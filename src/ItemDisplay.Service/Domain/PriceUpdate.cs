using System.Text.Json.Serialization;

namespace ItemDisplay.Service.Domain
{
    public class PriceUpdate
    {
        [property: JsonPropertyName("id")]
        public int ItemId { get; init; }
        [property: JsonPropertyName("price")]
        public decimal Price { get; set; }
        [property: JsonPropertyName("asOf")]
        public DateTime LastUpdatedAt { get; set; }
    }
}
