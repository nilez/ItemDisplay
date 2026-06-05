export type Item = {
    id: number;
    name: string;
}

export type PriceUpdate = {
    id: number;
    name: string;
    price: number;
    change: string;
    asOf: string;
}

export type ServerMessage =  
  | { type: "PRICEUPDATE"; payload: PriceUpdate[]; }  
  | { type: "ERROR"; message: string; };

export type PriceUpdateCallback = (update: PriceUpdate[]) => void;