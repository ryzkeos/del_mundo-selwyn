import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CART_STORAGE_KEY } from "@/config/app_config";
import type { CartItem } from "@/types/models";

interface CartValue {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal_minor: number;
  add: (item: Omit<CartItem, "quantity">, quantity: number) => void;
  set_quantity: (product_id: number, quantity: number) => void;
  remove: (product_id: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, set_items] = useState<CartItem[]>([]);
  const [ready, set_ready] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]") as CartItem[];
      if (Array.isArray(saved)) set_items(saved.filter((item) => item && typeof item.product_id === "number" && item.quantity > 0));
    } catch {}
    set_ready(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const add = useCallback((item: Omit<CartItem, "quantity">, quantity: number) => {
    set_items((current) => {
      const existing = current.find((line) => line.product_id === item.product_id);
      const next_quantity = Math.min((existing?.quantity ?? 0) + quantity, 50);
      if (existing) return current.map((line) => (line.product_id === item.product_id ? { ...line, ...item, quantity: next_quantity } : line));
      return [...current, { ...item, quantity: Math.min(quantity, 50) }];
    });
  }, []);

  const set_quantity = useCallback((product_id: number, quantity: number) => {
    set_items((current) => current.map((line) => (line.product_id === product_id ? { ...line, quantity: Math.max(1, Math.min(quantity, 50)) } : line)));
  }, []);

  const remove = useCallback((product_id: number) => set_items((current) => current.filter((line) => line.product_id !== product_id)), []);
  const clear = useCallback(() => set_items([]), []);

  const value = useMemo<CartValue>(
    () => ({
      items,
      ready,
      count: items.reduce((sum, line) => sum + line.quantity, 0),
      subtotal_minor: items.reduce((sum, line) => sum + line.price_minor * line.quantity, 0),
      add,
      set_quantity,
      remove,
      clear,
    }),
    [items, ready, add, set_quantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function use_cart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("use_cart needs CartProvider");
  return value;
}
