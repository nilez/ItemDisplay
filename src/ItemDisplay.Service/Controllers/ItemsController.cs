using ItemDisplay.Service.Domain;
using Microsoft.AspNetCore.Mvc;

namespace ItemDisplay.Service.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ItemsController : ControllerBase
    {        
        private readonly ILogger<ItemsController> logger;
        private readonly IReadOnlyList<Item> items;

        public ItemsController(ILogger<ItemsController> logger, IReadOnlyList<Item> items)
        {
            this.logger = logger;
            this.items = items;
        }

        [HttpGet]
        public IEnumerable<Item> GetItems()
        {
            return items;
        }
    }
}
