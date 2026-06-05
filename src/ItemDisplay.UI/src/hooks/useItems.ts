import { useState, useEffect } from "react";
import type { Item } from "../types/types";
import { getItems } from "../services/apiClient";

interface UseItemsResult {
    items: Item[];
    loading: boolean;
    error: string | null;   
}

export function useItems() : UseItemsResult {
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchItems = async () => {
            try {
                const data = await getItems();
                setItems(data);
            } catch (err) {
                setError((err as Error).message);
            } finally {
                setLoading(false);
            }
        };

        fetchItems();
    }, []);

    return { items, loading, error };   
}