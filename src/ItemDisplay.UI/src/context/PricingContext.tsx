import { createContext, useRef, useContext, type ReactNode } from "react";
import { PricingService } from "../services/PricingService";

const PricingContext = createContext<PricingService | null>(null);

const pricingServiceUrl = import.meta.env.VITE_SERVER_WEBSOCKET_BASE_URL;

export function PricingProvider({ children }: { children: ReactNode }) {
  const serviceRef = useRef<PricingService>(new PricingService(pricingServiceUrl));

  return (
    <PricingContext.Provider value={serviceRef.current}>
      {children}
    </PricingContext.Provider>
  );
}

export function usePricing(): PricingService {
  const context = useContext(PricingContext);
  if (!context) {
    throw new Error("usePricing must be used within a PricingProvider");
  }
  return context;
}
