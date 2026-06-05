import { useCallback, useEffect, useRef, useState } from "react";
import type { PriceUpdate } from "../types/types";
import { usePricing } from "../context/PricingContext";

type PriceMap = Record<number, PriceUpdate>;

export function usePriceFeed(publishIntervalMs: number) {
  const pricingService = usePricing();
  const lastUpdatedRef = useRef<Map<number, PriceUpdate>>(new Map());
  const [prices, setPrices] = useState<PriceMap>({});

  const handlePriceUpdate = useCallback((updates: PriceUpdate[]) => {
    for (const update of updates) {
      lastUpdatedRef.current.set(update.id, update);
    }
  }, []);

  useEffect(() => {
    const timerId = setInterval(() => {
      setPrices((prev) => {
        const next = { ...prev };

        for (const [id, update] of lastUpdatedRef.current.entries()) {
          const oldPrice = prev[id]?.price;
          const change =
            oldPrice !== undefined ? update.price - oldPrice : update.price;
          next[id] = { ...update, change: change.toFixed(3) };
        }

        return next;
      });
    }, publishIntervalMs);

    return () => clearInterval(timerId);
  }, [publishIntervalMs]);

  const subscribePrices = useCallback(() => {
    pricingService.subscribe(handlePriceUpdate);
  }, [pricingService, handlePriceUpdate]);

  const unSubscribePrices = useCallback(() => {
    pricingService.unsubscribe();    
    lastUpdatedRef.current.clear();
    setPrices({});
  }, [pricingService]);

  return {
    prices,
    subscribePrices,
    unSubscribePrices,
  };
}
