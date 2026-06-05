import type { ServerMessage, PriceUpdateCallback, Item } from "../types/types";

export class PricingService {
  private socket: WebSocket | null = null;
  private readonly url: string;
  private priceUpdateCallback: PriceUpdateCallback | null = null;  

  constructor(url: string) {
    this.url = url;    
    this.connect();
  }

  public connect(): void {
    if (this.socket) {
      console.warn("WebSocket is already connected.");
      return;
    }

    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      console.log("WebSocket connected.");
    };
    this.socket.onmessage = (event: MessageEvent) => {
      this.handleMessage(event.data as string);
    };

    this.socket.onclose = () => {
      console.log("WebSocket disconnected.");
      this.socket = null;
    };

    this.socket.onerror = (error) => {
      console.error(`[PricingService] WebSocket ${error}`, error);
    };
  }

  private handleMessage(rawMessage: string) {
    let msg : ServerMessage;

    try {
      msg = JSON.parse(rawMessage) as ServerMessage;
    } catch (err) {
      console.error("Failed to parse WebSocket message:", err);
      return;
    }
    if(msg.type === "PRICEUPDATE") {
      console.log("Received price update:", msg.payload);
      if (this.priceUpdateCallback) {
        this.priceUpdateCallback(msg.payload);
      }
    } else if (msg.type === "ERROR") {
      console.error("Received error message from server:", msg.message);
    }
  }

  public subscribe(callback: PriceUpdateCallback): void {
    this.priceUpdateCallback = callback;
    if (!this.socket) {
      console.warn("WebSocket is not connected. Attempting to connect...");      
    }
    if (this.socket) {
      this.socket.send(`{"type": "SUBSCRIBE"}`);
    }
  }

  public unsubscribe(): void {
    if (this.socket) {
      this.socket.send(`{"type": "UNSUBSCRIBE"}`);
    }    
  }

  public disconnect(): void {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}
