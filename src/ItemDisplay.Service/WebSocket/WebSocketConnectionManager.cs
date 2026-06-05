
namespace ItemDisplay.Service.WebSocket;

using System.Collections.Concurrent;
using System.Net.WebSockets;

public class WebSocketConnectionManager
{    
    private readonly ConcurrentDictionary<string, WebSocket> connections = new();        
    public event Action<int>? ConnectionsChanged;
    public string CreateConnection() { 
        return Guid.NewGuid().ToString(); ;
    }
    internal string AddConnection(WebSocket ws, string connectionId)
    {        
        connections[connectionId] = ws;
        ConnectionsChanged?.Invoke(connections.Count);
        return connectionId;
    }

    internal IEnumerable<string> GetAllConnections()
    {
        return connections.Keys.ToArray();
    }

    internal bool TryGetConnectionSocket(string connection, out WebSocket? socket)
    {
        return connections.TryGetValue(connection, out socket);
    }

    internal void RemoveConnection(string connectionId)
    {        
        connections.TryRemove(connectionId, out _);     
        ConnectionsChanged?.Invoke(connections.Count);
    }    
}
