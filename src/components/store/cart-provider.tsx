"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { packOrder } from "./pack-order";
import { toast } from "sonner";
import { storeRequest, messageFor, StoreRequestError } from "@/lib/store/client";
import type { Cart, CartState, Delivery, Personalization } from "@/lib/store/types";

type CartStage = "cart" | "edit" | "delivery";
type CheckoutResult = "success" | "login" | "error";

interface CartContextValue {
  cart: Cart | null;
  count: number;
  loading: boolean;
  busy: boolean;
  error: string | null;
  stage: CartStage | null;
  open: boolean;
  delivery: Delivery | undefined;
  editingId: string | undefined;
  addedTitle: string | undefined;
  openCart: (stage?: CartStage, id?: string) => void;
  closeCart: () => void;
  refreshCart: () => Promise<void>;
  addItem: (item: Personalization & { variantId: string; quantity: number }, title: string) => Promise<void>;
  editItem: (item: Personalization & { lineId: string; quantity: number }) => Promise<boolean>;
  removeItem: (lineId: string) => Promise<void>;
  checkout: (details: Delivery | { resume: true }) => Promise<CheckoutResult>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<CartStage | null>(null);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string>();
  const [addedTitle, setAddedTitle] = useState<string>();
  const [delivery, setDelivery] = useState<Delivery>();
  const pending = useRef(false);
  const revision = useRef(0);
  const channel = useRef<BroadcastChannel | null>(null);

  const loadCart = useCallback(async () => {
    if (pending.current) return;
    const request = ++revision.current;
    try {
      const state = await storeRequest<CartState>("cart");
      if (request !== revision.current) return;
      setError(null);
      setCart(state.cart);
      setDelivery((draft) => state.cart ? state.delivery ?? draft : undefined);
    } catch (error) {
      if (request === revision.current) setError(messageFor(error));
    } finally {
      if (request === revision.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const scheduled = window.setTimeout(() => void loadCart(), 0);
    const updates = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("union-cart");
    channel.current = updates;
    if (updates) updates.onmessage = () => void loadCart();
    return () => {
      window.clearTimeout(scheduled);
      channel.current = null;
      updates?.close();
    };
  }, [loadCart]);

  async function refreshCart() {
    if (pending.current) return;
    setLoading(true);
    await loadCart();
  }

  function openCart(nextStage: CartStage = "cart", id?: string) {
    setEditingId(id);
    setStage(nextStage);
    setOpen(true);
  }

  function closeCart() {
    setOpen(false);
    setEditingId(undefined);
    setAddedTitle(undefined);
  }

  async function mutate(action: string, body: object, confirmed?: () => Promise<void>) {
    if (pending.current) throw new StoreRequestError("Please wait for the cart to finish updating.", "BUSY");
    pending.current = true;
    revision.current += 1;
    setLoading(false);
    setBusy(true);
    setError(null);
    try {
      const send = () => storeRequest<CartState>(action, body);
      const result = "locks" in navigator ? await navigator.locks.request("union-cart", send) : await send();
      if (confirmed) await confirmed().catch(() => undefined);
      setCart(result.cart);
      if (!result.cart?.items.length) setDelivery(undefined);
      channel.current?.postMessage("changed");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  async function addItem(item: Personalization & { variantId: string; quantity: number }, title: string) {
    await mutate("add", item, () => packOrder(item.greetingWording.trim()));
    setAddedTitle(title);
    openCart();
  }

  async function editItem(item: Personalization & { lineId: string; quantity: number }) {
    try {
      await mutate("edit", item);
      setAddedTitle(undefined);
      openCart();
      toast.success("Cart updated");
      return true;
    } catch (error) {
      setError(messageFor(error));
      return false;
    }
  }

  async function removeItem(lineId: string) {
    try {
      await mutate("remove", { lineId }, async () => {
        const row = document.querySelector<HTMLElement>('[data-line="' + CSS.escape(lineId) + '"]');
        if (row && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          await row.animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(18px)" }], { duration: 180 }).finished;
        }
      });
      setAddedTitle(undefined);
      toast.success("Item removed from your cart");
    } catch (error) {
      setError(messageFor(error));
    }
  }

  async function checkout(details: Delivery | { resume: true }): Promise<CheckoutResult> {
    if (!("resume" in details)) setDelivery(details);
    try {
      await mutate("checkout", details);
      closeCart();
      toast.success("Checkout successful!", { description: "Your delivery details have been saved." });
      return "success";
    } catch (error) {
      if (error instanceof StoreRequestError && error.code === "AUTH_REQUIRED") {
        closeCart();
        return "login";
      }
      const missingItems = error instanceof StoreRequestError && ["EMPTY_CART", "OUT_OF_STOCK"].includes(error.code ?? "");
      setError(messageFor(error));
      openCart(missingItems ? "cart" : "delivery");
      return "error";
    }
  }

  const count = cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  return (
    <CartContext.Provider value={{ cart, count, loading, busy, error, stage, open, delivery, editingId, addedTitle,
      openCart, closeCart, refreshCart, addItem, editItem, removeItem, checkout }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("Use the cart inside CartProvider.");
  return context;
}
