"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/types/api";

export interface CartLine { product_id: number; name: string; unit: string; price_cents: number; quantity: number; stock: number; image_version: string | null }
interface CartValue {
  items: CartLine[]; count: number; total_cents: number;
  add: (product: Product) => void; set_quantity: (product_id: number, quantity: number) => void; remove: (product_id: number) => void; clear: () => void;
}

const CART_KEY = "fresh_dairy_cart";
const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, set_items] = useState<CartLine[]>([]);
  const [ready, set_ready] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
      if (Array.isArray(saved)) set_items(saved.filter((line) => line && typeof line.product_id === "number" && line.quantity > 0));
    } catch { /* storage blocked */ }
    set_ready(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch { /* storage blocked */ }
  }, [items, ready]);

  const add = useCallback((product: Product) => {
    set_items((list) => list.some((line) => line.product_id === product.id) ? list : [...list, { product_id: product.id, name: product.name, unit: product.unit, price_cents: product.price_cents, quantity: 1, stock: product.stock, image_version: product.image_version }]);
  }, []);
  const set_quantity = useCallback((product_id: number, quantity: number) => {
    set_items((list) => list.flatMap((line) => line.product_id !== product_id ? [line] : quantity <= 0 ? [] : [{ ...line, quantity: Math.min(quantity, line.stock) }]));
  }, []);
  const remove = useCallback((product_id: number) => set_items((list) => list.filter((line) => line.product_id !== product_id)), []);
  const clear = useCallback(() => set_items([]), []);

  const value = useMemo(() => ({
    items, count: items.reduce((sum, line) => sum + line.quantity, 0), total_cents: items.reduce((sum, line) => sum + line.quantity * line.price_cents, 0), add, set_quantity, remove, clear,
  }), [items, add, set_quantity, remove, clear]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function use_cart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("use_cart needs CartProvider");
  return value;
}
