"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine, MenuItem } from "@/lib/types";

const STORAGE_KEY = "bitego_cart";

type CartContextValue = {
  restaurantId: string | null;
  items: CartLine[];
  addItem: (item: MenuItem, restaurantId: string) => { error?: string };
  setQty: (menuItemId: string, qty: number) => void;
  clear: () => void;
  itemCount: number;
  itemTotal: number;
};

const CartContext = createContext<CartContextValue | null>(null);

function loadCart(): { restaurantId: string | null; items: CartLine[] } {
  if (typeof window === "undefined") return { restaurantId: null, items: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { restaurantId: null, items: [] };
    return JSON.parse(raw) as { restaurantId: string | null; items: CartLine[] };
  } catch {
    return { restaurantId: null, items: [] };
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = loadCart();
    setRestaurantId(saved.restaurantId);
    setItems(saved.items);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ restaurantId, items }));
  }, [restaurantId, items, ready]);

  const addItem = useCallback(
    (item: MenuItem, nextRestaurantId: string) => {
      if (restaurantId && restaurantId !== nextRestaurantId && items.length) {
        return {
          error: "Your cart has items from another restaurant. Clear it to add these dishes.",
        };
      }
      setRestaurantId(nextRestaurantId);
      setItems((prev) => {
        const existing = prev.find((l) => l.menuItemId === item.id);
        if (existing) {
          return prev.map((l) => (l.menuItemId === item.id ? { ...l, qty: l.qty + 1 } : l));
        }
        return [
          ...prev,
          {
            menuItemId: item.id,
            restaurantId: nextRestaurantId,
            name: item.name,
            price: item.price,
            veg: item.veg,
            qty: 1,
            image: item.image,
          },
        ];
      });
      return {};
    },
    [items.length, restaurantId],
  );

  const setQty = useCallback((menuItemId: string, qty: number) => {
    setItems((prev) => {
      const next = prev
        .map((l) => (l.menuItemId === menuItemId ? { ...l, qty } : l))
        .filter((l) => l.qty > 0);
      if (!next.length) setRestaurantId(null);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    setRestaurantId(null);
  }, []);

  const itemCount = useMemo(() => items.reduce((s, l) => s + l.qty, 0), [items]);
  const itemTotal = useMemo(() => items.reduce((s, l) => s + l.price * l.qty, 0), [items]);

  return (
    <CartContext.Provider
      value={{ restaurantId, items, addItem, setQty, clear, itemCount, itemTotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
