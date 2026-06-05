import type { Item } from "../types/types";

const API_BASE_URL = import.meta.env.VITE_SERVER_API_BASE_URL;

export async function getItems(): Promise<Item[]>{
    const response = await fetch(`${API_BASE_URL}/items`);
    if (!response.ok) {
        throw new Error(`Failed to fetch items: ${response.statusText}`);
    }
    return response.json();
}