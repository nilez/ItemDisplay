# Items Display Solution

This repository contains a full-stack sample application composed of:

- `ItemDisplay.Service` (ASP.NET Core Web API + WebSocket server)
- `ItemDisplay.UI` (React + TypeScript + Vite frontend)

## Solution Structure

- `ItemDisplay.sln`: .NET solution file
- `src/ItemDisplay.Service`: Backend service
- `src/ItemDisplay.UI`: Frontend application

## Design considerations

### Front End

- The UI opens one WebSocket connection per browser session and sends subscribe or unsubscribe messages to control streaming. This keeps the protocol extensible for additional real-time commands on the same channel.
- `PricingService` owns WebSocket lifecycle and subscription logic, keeping transport details out of React components.
- `PricingContext` provides a shared access point to pricing state and actions so multiple components can consume live updates consistently.
- The initial item list is loaded through REST (`/api/items`), while price changes are delivered through WebSocket updates.
- One update per second requirement is enforced using throttle on the client side. There is no way to enforce 1 second constraint across the sever and client. To make this clear the server is designed to publish updates at every 700ms.

### Backend

- `ItemDisplay.Service` is organized as a lightweight API plus a WebSocket endpoint for real-time price streaming.
- Items are loaded from configuration at startup and registered as singleton read-only data for controller access.
- `PriceUpdateService` runs as a hosted background service that generates or coordinates price updates.
- `WebSocketConnectionManager` tracks active client sockets, while `ItemPriceUpdateWebSocketHandler` handles per-connection message processing.
- Controllers expose HTTP endpoints under `/api` for request-response data access, while `/ws` is dedicated to bi-directional streaming.
- CORS policy allows the local UI origin (`http://localhost:5173`) during development.

### Server-Client Communication Diagram

```mermaid
sequenceDiagram
  autonumber
  participant UI as ItemDisplay.UI (React Client)
  participant API as ItemDisplay.Service API
  participant WS as WebSocket Handler (/ws)
  participant PUB as PriceUpdateService

  UI->>API: GET /api/items
  API-->>UI: 200 OK + Items

  UI->>WS: Open WebSocket ws://localhost:5079/ws
  UI->>WS: {"type":"SUBSCRIBE"}
  WS->>WS: Register connection

  loop Every ~700ms (server publish cadence)
    PUB->>WS: Create PRICEUPDATE payload
    WS-->>UI: {"type":"PRICEUPDATE","payload":[...]}
    UI->>UI: Throttle/render updates (publish interval)
  end

  UI->>WS: {"type":"UNSUBSCRIBE"}
  WS->>WS: Remove connection
```

## Assumptions and Extensions

This is a strip down version of a ideal streaming updates solutions, used in continual real time updates from sever to the client based on client subscriptions. I have developed real-time FX streaming prices in FX sales application, on similar architecture. 

Following are the assumptions used for the test solutions and future extensions. 

- `PriceUpdateService` runs continuously. Ideally it should synchronise based on open connections. 
- The price updates are not granular at each item level. Ideally we will updates per item. Rest of the solution is fashioned around this assumptions.
- Used JSON as transfer protocol between server and client. This provide testability and visibility for easy of debug. To reduce message size and improve efficiency, Protobuf could be used instead.
- Since updates for all items come as atomic, we don't have tearing issue however we can use useSyncExternalStore.
- I used AI for scaffolding and development assistance.

## Prerequisites

- .NET SDK 9.0+
- Node.js 20+
- npm 10+

## Run the Backend (`ItemDisplay.Service`)

From the solution root:

```bash
cd src/ItemDisplay.Service
dotnet restore
dotnet run
```

Default local URL:

- `http://localhost:5079`

## Run the Frontend (`ItemDisplay.UI`)

Open a second terminal from the solution root:

```bash
cd src/ItemDisplay.UI
npm install
npm run dev
```

Default local URL:

- `http://localhost:5173`

## Development Notes

- CORS in the backend currently allows `http://localhost:5173`.
- WebSocket endpoint is exposed by the backend at:
  - `ws://localhost:5079/ws`
- API controllers are mapped under `/api` (for example `/api/items`).

## Build Commands

Backend:

```bash
cd src/ItemDisplay.Service
dotnet build
```

Frontend:

```bash
cd src/ItemDisplay.UI
npm run build
```

## Useful Files

- `src/ItemDisplay.Service/Program.cs`: Service startup, CORS, WebSocket mapping
- `src/ItemDisplay.Service/Properties/launchSettings.json`: Backend local URL/profile
- `src/ItemDisplay.Service/Controllers/ItemsController.cs`: Items API endpoint
- `src/ItemDisplay.UI/package.json`: Frontend scripts and dependencies
