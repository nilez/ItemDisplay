import "./App.css";
import { useState, useRef, useEffect, useCallback } from "react";
import { useItems } from "./hooks/useItems";
import type { PriceUpdate } from "./types/types";
import { usePricing } from "./context/PricingContext";

function App() {
  const publishInterval =
    parseInt(import.meta.env.VITE_PUBLISH_INTERVAL_MS) || 1000;
  const { items, loading, error } = useItems();
  const pricingService = usePricing();
  const lastUpdatedRef = useRef<Map<number, PriceUpdate>>(new Map());
  const [prices, setPrices] = useState<Record<number, PriceUpdate>>({});

  const handlePriceUpdate = useCallback((update: PriceUpdate[]) => {
    for (const eachItemUpdate of update) {
      lastUpdatedRef.current.set(eachItemUpdate.id, eachItemUpdate);
    }
  },[]);

  useEffect(() => {
    const id = setInterval(() => {
      setPrices(prev => {
        const next = { ...prev };
        for (const [id, update] of lastUpdatedRef.current.entries()) {
          const oldPrice = prev[id]?.price;
          const change = oldPrice !== undefined ? update.price - oldPrice : update.price;
          next[id] = {...update, change: change.toFixed(3)};
        }
        return next;
      }); 
    }, publishInterval);
    return () => clearInterval(id);
  }, [publishInterval]);

  const subscribePrices = useCallback(() => {
    //pricingService.connect(); 
    pricingService.subscribe(handlePriceUpdate);
  }, [pricingService, handlePriceUpdate]);

  const unSubscribePrices = useCallback(() => {
    pricingService.unsubscribe();    
  }, [pricingService]);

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
          {items.map((item) => {
              const p = prices[item.id];
              const change = p ? parseFloat(p.change) : 0;              
              const dirClass = change > 0 ? "item-cell--up" : change < 0 ? "item-cell--down" : "";
              const arrow = change > 0 ? "▲" : change < 0 ? "▼" : "";
              return (
                <tr key={item.id}>
                  <td className="item-cell">{item.id}</td>
                  <td className="item-cell">{item.name}</td>
                  <td className={`item-cell ${dirClass}`}>
                    {p ? (
                      <span className="price-cell">
                        <span className="price-cell-arrow">{arrow}</span>
                        <span className="price-cell-value">{p.price.toFixed(3)}</span>
                      </span>
                    ) : "-"}
                  </td>
                  <td className="item-cell">{p ? new Date(p.asOf).toLocaleTimeString() : "-"}</td>
                </tr>
              );
            })
          }
          </tbody>
        </table>
      </main>
    </div>
  );
}

export default App;
