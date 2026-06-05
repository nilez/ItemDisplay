namespace ItemDisplay.Service.WebSocket;

using ItemDisplay.Service.Domain;
using ItemDisplay.Service.WebSocket.Messages;
using System.Collections.Generic;
using System.Net.WebSockets;
using System.Text;
using System.Text.Json;

public class ItemPriceUpdateWebSocketHandler
{
    private readonly WebSocketConnectionManager connectionManager;
    private readonly ILogger<ItemPriceUpdateWebSocketHandler> logger;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower
    };

    public ItemPriceUpdateWebSocketHandler(WebSocketConnectionManager connectionManager,
        ILogger<ItemPriceUpdateWebSocketHandler> logger)
    {
        this.connectionManager = connectionManager;
        this.logger = logger;
    }

    public async Task HandleAsync(WebSocket webSocket, CancellationToken cancellationToken)
    {
        var connectionId = connectionManager.CreateConnection();
        logger.LogInformation("WebSocket connected: {connectionId}", connectionId);

        try
        {
            var buffer = new byte[4096];
            while (webSocket.State == WebSocketState.Open && !cancellationToken.IsCancellationRequested)
            {
                var result = await webSocket.ReceiveAsync(new ArraySegment<byte>(buffer), cancellationToken);

                if (result.MessageType == WebSocketMessageType.Close)
                    break;

                if (result.MessageType == WebSocketMessageType.Text)
                {
                    var messageText = Encoding.UTF8.GetString(buffer, 0, result.Count);
                    await ProcessMessageAsync(connectionId, webSocket, messageText, cancellationToken);
                }
            }
        }
        catch (WebSocketException ex)
        {
            logger.LogWarning(ex, "WebSocket error for {ConnectionId}", connectionId);
        }
        catch (TaskCanceledException ex)
        {
            logger.LogWarning(ex, "TaskCanceledException cancelled for {ConnectionId}", connectionId);
        }
        finally
        {
            connectionManager.RemoveConnection(connectionId);
            logger.LogInformation("WebSocket disconnected: {ConnectionId}", connectionId);

            if (webSocket.State == WebSocketState.Open || webSocket.State == WebSocketState.CloseReceived)
            {
                try
                {
                    await webSocket.CloseAsync(WebSocketCloseStatus.NormalClosure, "Closing", CancellationToken.None);
                }
                catch { /* ignore close errors */ }
            }
        }
    }

    private async Task ProcessMessageAsync(string connectionId, WebSocket webSocket, string messageText, CancellationToken cancellationToken)
    {
        try
        {
            var message = JsonSerializer.Deserialize<ClientMessage>(messageText, JsonOptions);
            if (message is null) return;

            switch (message.Type)
            {
                case "SUBSCRIBE":
                    await HandleSubscribeAsync(connectionId, webSocket, cancellationToken);
                    break;
                case "UNSUBSCRIBE":
                    await HandleUnsubscribeAsync(connectionId, cancellationToken);
                    break;
                default: break;
            }

        }
        catch (JsonException ex)
        {
        }
    }

    private async Task HandleUnsubscribeAsync(string connectionId, CancellationToken cancellationToken)
    {
        connectionManager.RemoveConnection(connectionId);
    }

    private async Task HandleSubscribeAsync(string connectionId, WebSocket webSocket, CancellationToken cancellationToken)
    {
        connectionManager.AddConnection(webSocket, connectionId);
    }

    internal ServerMessage CreateUpdateMessage(IEnumerable<PriceUpdate> priceUpdates)
    {
        return new ServerMessage() { Type = "PRICEUPDATE", Payload = priceUpdates };
    }

    internal ServerMessage CreateError(string error)
    {
        return new ServerMessage() { Type = "ERROR", Message = error };
    }

    internal async Task SendServerMessageAsync(WebSocket socket, ServerMessage updateMessage, CancellationToken stoppingToken)
    {
        if (socket.State != WebSocketState.Open) return;

        var json = JsonSerializer.Serialize(updateMessage, JsonOptions);
        var bytes = Encoding.UTF8.GetBytes(json);
        await socket.SendAsync(new ArraySegment<byte>(bytes), WebSocketMessageType.Text, true, stoppingToken);
    }   
}
