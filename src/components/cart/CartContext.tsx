"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem, CartItemCustomization } from "@/types/database";

const CART_STORAGE_KEY = "cakeist_hestia_cart_v1";

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateCustomization: (
    id: string,
    customization: CartItemCustomization,
    size?: string,
    flavour?: string,
    unitPrice?: number
  ) => void;
  clearCart: () => void;
  justAddedPulse: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

function makeCartItemId(item: {
  product_id: string;
  size: string;
  flavour: string;
  customization: CartItemCustomization;
}): string {
  return [
    item.product_id,
    item.size || "default",
    item.flavour || "default",
    item.customization.is_eggless ? "eggless" : "regular",
    (item.customization.custom_message || "").trim().toLowerCase(),
  ].join("::");
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [justAddedPulse, setJustAddedPulse] = useState(false);

  useEffect(() => {
    const id = queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
      } catch {
        // Ignore malformed storage
      } finally {
        setIsHydrated(true);
      }
    });
    void id;
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, isHydrated]);

  const addItem = useCallback((newItem: Omit<CartItem, "id">) => {
    if (!newItem.is_available) return;
    const id = makeCartItemId(newItem);

    setItems((prev) => {
      const existing = prev.find((i) => i.id === id);
      if (existing) {
        return prev.map((i) =>
          i.id === id
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i
        );
      }
      return [...prev, { ...newItem, id }];
    });

    setJustAddedPulse(true);
    setTimeout(() => setJustAddedPulse(false), 700);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  }, []);

  const updateCustomization = useCallback(
    (
      id: string,
      customization: CartItemCustomization,
      size?: string,
      flavour?: string,
      unitPrice?: number
    ) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const updated: CartItem = {
            ...item,
            customization,
            size: size ?? item.size,
            flavour: flavour ?? item.flavour,
            unit_price: unitPrice ?? item.unit_price,
          };
          updated.id = makeCartItemId(updated);
          return updated;
        })
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        isCartOpen,
        setIsCartOpen,
        addItem,
        removeItem,
        updateQuantity,
        updateCustomization,
        clearCart,
        justAddedPulse,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
