using ItemDisplay.Service.Domain;
using System.Text.Json.Serialization;

namespace ItemDisplay.Service.WebSocket.Messages
{
    public record ServerMessage
    {
        [JsonPropertyName("type")]
        public string Type { get; init; }
        
        [JsonPropertyName("payload")]
        public IEnumerable<PriceUpdate>? Payload { get; init; }

        [JsonPropertyName("message")]
        public string? Message { get; init; }
    }
}
