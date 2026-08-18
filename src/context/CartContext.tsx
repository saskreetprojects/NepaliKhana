"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export type CartLineItem = {
  id: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
};

type CartContextValue = {
  items: CartLineItem[];
  addItem: (item: Omit<CartLineItem, "quantity">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
};

const STORAGE_KEY = "nepalikhana-cart";
const EMPTY_CART: CartLineItem[] = [];
const cartListeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedItems: CartLineItem[] = EMPTY_CART;

const CartContext = createContext<CartContextValue | null>(null);

function parseCart(raw: string | null): CartLineItem[] {
  if (!raw) return EMPTY_CART;
  try {
    const parsed = JSON.parse(raw) as CartLineItem[];
    return Array.isArray(parsed) ? parsed : EMPTY_CART;
  } catch {
    return EMPTY_CART;
  }
}

function emitCartChange() {
  cartListeners.forEach((listener) => listener());
}

function getCartSnapshot(): CartLineItem[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  cachedItems = parseCart(raw);
  return cachedItems;
}

function getServerCartSnapshot() {
  return EMPTY_CART;
}

function subscribeCart(onStoreChange: () => void) {
  cartListeners.add(onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    cartListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function persistCart(next: CartLineItem[]) {
  const raw = JSON.stringify(next);
  window.localStorage.setItem(STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedItems = next;
  emitCartChange();
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const [isOpen, setIsOpen] = useState(false);

  const addItem = useCallback((item: Omit<CartLineItem, "quantity">) => {
    const prev = getCartSnapshot();
    const existing = prev.find((entry) => entry.id === item.id);
    persistCart(
      existing
        ? prev.map((entry) =>
            entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry,
          )
        : [...prev, { ...item, quantity: 1 }],
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    persistCart(getCartSnapshot().filter((entry) => entry.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    const prev = getCartSnapshot();
    persistCart(
      quantity < 1
        ? prev.filter((entry) => entry.id !== id)
        : prev.map((entry) => (entry.id === id ? { ...entry, quantity } : entry)),
    );
  }, []);

  const clearCart = useCallback(() => persistCart([]), []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      toggleCart: () => setIsOpen((open) => !open),
    }),
    [
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
      isOpen,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

export function useCartOptional() {
  return useContext(CartContext);
}
