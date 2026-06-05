import "./App.css";
import { useItems } from "./hooks/useItems";
import { usePriceFeed } from "./hooks/usePriceFeed";

import { ItemRow } from "./components/ItemRow.tsx";

function App() {
  const publishInterval =
    parseInt(import.meta.env.VITE_PUBLISH_INTERVAL_MS) || 1000;
  const { items, loading, error } = useItems();
  const { prices, subscribePrices, unSubscribePrices } =
    usePriceFeed(publishInterval);

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Product Dashboard</h1>
        <div className="app-header-actions">
          <button className="subscribe-button" onClick={subscribePrices}>
            Subscribe
          </button>
          <button className="unsubscribe-button" onClick={unSubscribePrices}>
            Unsubscribe
          </button>
        </div>
      </header>
      <main className="app-main">
        <div className={`status-banner ${error ? "status-banner--error" : ""}`}>
          {loading ? "Loading..." : error ? `Error: ${error}` : null}
        </div>
        <table className="items-table">
          <thead>
            <tr>
              <th className="header-cell">Id</th>
              <th className="header-cell">Name</th>
              <th className="header-cell">Price</th>              
              <th className="header-cell">Updated At</th>
            </tr>
          </thead>
          <tbody>
          {items.map((item) => (
            <ItemRow key={item.id} item={item} price={prices[item.id]} />
          ))}
          </tbody>
        </table>
      </main>
    </div>
  );
}

export default App;
