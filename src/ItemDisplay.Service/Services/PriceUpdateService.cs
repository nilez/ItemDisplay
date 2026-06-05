using ItemDisplay.Service.Domain;
using ItemDisplay.Service.WebSocket;
using System.Net.WebSockets;

namespace ItemDisplay.Service.Services
{
    public class PriceUpdateService : BackgroundService
    {
        private readonly List<PriceUpdate> priceUpdates;
        private readonly WebSocketConnectionManager connectionManager;
        private readonly ItemPriceUpdateWebSocketHandler publishHandler;
        private readonly ILogger<PriceUpdateService> logger;
        private const decimal basePrice = 10.11m;
        private readonly Random random = new();
      
        public PriceUpdateService(IReadOnlyList<Item> items,
            WebSocketConnectionManager connectionManager,
            ItemPriceUpdateWebSocketHandler publishHandler, ILogger<PriceUpdateService> logger)
        {
            this.priceUpdates = items.Select(i => new PriceUpdate() { ItemId = i.Id }).ToList();
            this.connectionManager = connectionManager;         
            this.publishHandler = publishHandler;
            this.logger = logger;
        }

        private IEnumerable<PriceUpdate> DoPriceUpdate()
        {
            foreach (var item in priceUpdates)
            {
                item.Price = basePrice + (random.Next(1000) / 1000m);
                item.LastUpdatedAt = DateTime.UtcNow;
            }
            return priceUpdates;
        }

        
        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            logger.LogInformation("Price update service started");
            // Alaways runs, this is not ideal. 
            // Should use signal mechanism based on number of connections open.
            // Start when more than 0 connections, stop when 0 connections.
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {                                    
                    await Task.Delay(TimeSpan.FromMilliseconds(700), stoppingToken);

                    var allConnections = connectionManager.GetAllConnections();
                    var updateMessage = publishHandler.CreateUpdateMessage(DoPriceUpdate());
                    foreach (var connection in allConnections)
                    {
                        if (connectionManager.TryGetConnectionSocket(connection, out var socket) && socket?.State == WebSocketState.Open)
                        {
                            try
                            {
                                await publishHandler.SendServerMessageAsync(socket, updateMessage, stoppingToken);
                            }
                            catch (WebSocketException ex)
                            {
                                connectionManager.RemoveConnection(connection);
                            }
                        }
                    }
                    
                }
                catch (OperationCanceledException)
                {
                    break;
                }
                catch (Exception ex)
                {
                    logger.LogError(ex, "Error broadcasting price udpates");
                }
            }
        }
    }
}
