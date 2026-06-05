using ItemDisplay.Service.Domain;
using ItemDisplay.Service.Services;
using ItemDisplay.Service.WebSocket;
using System.Numerics;

namespace ItemDisplay.Service
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.
            
            var items = builder.Configuration.GetSection("ConfigItems").Get<List<Item>>() ?? new List<Item>();

            builder.Services.AddSingleton<IReadOnlyList<Item>>(items);
            builder.Services.AddSingleton<WebSocketConnectionManager>();
            builder.Services.AddSingleton<ItemPriceUpdateWebSocketHandler>();
            builder.Services.AddHostedService<PriceUpdateService>();

            builder.Services.AddControllers();

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("Dev", policy =>
                {
                    policy.WithOrigins("http://localhost:5173")
                          .AllowAnyHeader()
                          .AllowAnyMethod();
                });
            });

            var app = builder.Build();

            app.UseCors("Dev");
            app.UseWebSockets();

            app.Use(async (context, next) =>
            {
                if (context.Request.Path == "/ws" && context.WebSockets.IsWebSocketRequest)
                {
                    var ws = await context.WebSockets.AcceptWebSocketAsync();
                    var handler = context.RequestServices.GetRequiredService<ItemPriceUpdateWebSocketHandler>();
                    await handler.HandleAsync(ws, context.RequestAborted);
                }
                else {
                    await next(context);
                }
            });

            // Configure the HTTP request pipeline.            

            app.MapControllers();
            app.Run();
        }
    }
}
