"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/lib/types";

export interface CartItem {
  id: number;
  slug: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  quantity: number;
}

interface Toast {
  id: number;
  message: string;
  kind: "success" | "error" | "info";
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: number[];
  cartCount: number;
  wishlistCount: number;
  cartSubtotal: number;
  cartReady: boolean;
  addToCart: (product: Product, quantity?: number, silent?: boolean) => void;
  updateQuantity: (id: number, quantity: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isWishlisted: (id: number) => boolean;
  toast: (message: string, kind?: Toast["kind"]) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);
// v3: seven clothing-like catalogue items were removed and product ids shifted, so old carts/wishlists are discarded.
const CART_KEY = "aio_cart_v3";
const WISH_KEY = "aio_wishlist_v3";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ready, setReady] = useState(false);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (Array.isArray(c)) setCart(c.filter((i) => i && typeof i.id === "number" && Number.isFinite(i.quantity) && i.quantity >= 0));
      const w = JSON.parse(localStorage.getItem(WISH_KEY) || "[]");
      if (Array.isArray(w)) setWishlist(w.filter((i) => typeof i === "number"));
    } catch {
      // ignore corrupted local storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, ready]);

  const toast = useCallback((message: string, kind: Toast["kind"] = "success") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message, kind }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const addToCart = useCallback(
    (product: Product, quantity?: number, silent = false) => {
      const qty = Math.max(1, Math.floor(quantity ?? 1));
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) {
          return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + qty } : i));
        }
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            mrp: product.mrp,
            image: product.images[0] || "",
            quantity: qty,
          },
        ];
      });
      if (!silent) toast(`${product.name} added to your cart (${qty} pcs).`);
    },
    [toast]
  );

  const updateQuantity = useCallback((id: number, quantity: number) => {
    setCart((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, quantity: Math.max(0, Math.min(100000, Math.floor(Number.isFinite(quantity) ? quantity : 0))) } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((id: number) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlist((prev) => {
        if (prev.includes(product.id)) {
          toast(`${product.name} removed from your wishlist.`, "info");
          return prev.filter((id) => id !== product.id);
        }
        toast(`${product.name} saved to your wishlist.`);
        return [...prev, product.id];
      });
    },
    [toast]
  );

  const value = useMemo<StoreContextValue>(() => {
    const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
      cart,
      wishlist,
      cartCount,
      wishlistCount: wishlist.length,
      cartSubtotal,
      cartReady: ready,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted: (id: number) => wishlist.includes(id),
      toast,
    };
  }, [cart, wishlist, ready, addToCart, updateQuantity, removeFromCart, clearCart, toggleWishlist, toast]);

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div className="toast-host" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`} role="status">
            <span className="toast-dot" />
            {t.message}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
