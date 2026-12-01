"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItemKind, CartLineItem } from "@/lib/types";

const STORAGE_KEY = "tv-cart-v1";

type CartContextValue = {
  items: CartLineItem[];
  count: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  addItem: (
    item: Omit<CartLineItem, "qty"> & { qty?: number },
    options?: { openDrawer?: boolean },
  ) => void;
  removeItem: (id: string, kind: CartItemKind) => void;
  setQty: (id: string, kind: CartItemKind, qty: number) => void;
  clear: () => void;
  hasItem: (id: string, kind: CartItemKind) => boolean;
};

const CartContext = createContext<CartContextValue | null>(null);

function lineKey(id: string, kind: CartItemKind) {
  return `${kind}:${id}`;
}

function normalizeQty(value: unknown): number | null {
  const qty = Math.floor(Number(value));
  if (!Number.isFinite(qty) || qty < 1) return null;
  return Math.min(12, qty);
}

function normalizeLines(parsed: unknown): CartLineItem[] {
  if (!Array.isArray(parsed)) return [];
  const lines: CartLineItem[] = [];
  for (const raw of parsed) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Partial<CartLineItem>;
    if (!item.id || !item.name) continue;
    if (item.kind !== "service" && item.kind !== "product") continue;
    const qty = normalizeQty(item.qty);
    if (qty == null) continue;
    lines.push({
      id: String(item.id),
      kind: item.kind,
      name: String(item.name),
      price:
        item.price == null || Number.isFinite(Number(item.price))
          ? (item.price as number | null)
          : null,
      image_url: item.image_url ? String(item.image_url) : undefined,
      qty,
    });
  }
  return lines;
}

function readStoredCart(): CartLineItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return normalizeLines(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setItems(readStoredCart());
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback(
    (
      item: Omit<CartLineItem, "qty"> & { qty?: number },
      options?: { openDrawer?: boolean },
    ) => {
      setItems((prev) => {
        const key = lineKey(item.id, item.kind);
        const existing = prev.find((p) => lineKey(p.id, p.kind) === key);
        if (existing) {
          return prev.map((p) =>
            lineKey(p.id, p.kind) === key
              ? { ...p, qty: Math.min(12, p.qty + (item.qty ?? 1)) }
              : p,
          );
        }
        return [...prev, { ...item, qty: item.qty ?? 1 }];
      });
      if (options?.openDrawer !== false) setOpen(true);
    },
    [],
  );

  const removeItem = useCallback((id: string, kind: CartItemKind) => {
    setItems((prev) => prev.filter((p) => !(p.id === id && p.kind === kind)));
  }, []);

  const setQty = useCallback((id: string, kind: CartItemKind, qty: number) => {
    const next = Math.max(0, Math.min(12, Math.floor(qty)));
    if (!Number.isFinite(next)) return;
    setItems((prev) => {
      if (next <= 0) return prev.filter((p) => !(p.id === id && p.kind === kind));
      return prev.map((p) =>
        p.id === id && p.kind === kind ? { ...p, qty: next } : p,
      );
    });
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const hasItem = useCallback(
    (id: string, kind: CartItemKind) =>
      items.some((p) => p.id === id && p.kind === kind),
    [items],
  );

  const count = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      count,
      open,
      setOpen,
      addItem,
      removeItem,
      setQty,
      clear,
      hasItem,
    }),
    [items, count, open, addItem, removeItem, setQty, clear, hasItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
