"use client";
import { create } from "zustand";
import { api, errorMessage } from "@/lib/api";
import type { Cart } from "@/lib/types";
import { useAuth } from "./auth";
import { useUI } from "./ui";

/** The cart lives in the database; this store only keeps the latest copy of it. */
interface CartState {
  cart: Cart | null;
  drawerOpen: boolean;
  busy: boolean;
  load: () => Promise<void>;
  reset: () => void;
  add: (artworkId: number) => Promise<void>;
  setQty: (itemId: number, qty: number) => Promise<void>;
  remove: (itemId: number) => Promise<void>;
  setGiftWrap: (giftWrap: boolean) => Promise<void>;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const useCart = create<CartState>()((set, get) => {
  // Runs one cart change at a time and shows the API's message if it is refused
  const change = async (work: () => Promise<Cart>) => {
    if (get().busy) return false;
    set({ busy: true });
    try {
      set({ cart: await work() });
      return true;
    } catch (err) {
      useUI.getState().notify(errorMessage(err), "error");
      return false;
    } finally {
      set({ busy: false });
    }
  };

  return {
    cart: null,
    drawerOpen: false,
    busy: false,
    load: async () => {
      try {
        set({ cart: await api<Cart>("/cart") });
      } catch (err) {
        useUI.getState().notify(errorMessage(err), "error");
      }
    },
    reset: () => set({ cart: null, drawerOpen: false }),
    add: async (artworkId) => {
      if (!useAuth.getState().user) {
        // A full page load is fine here: the session comes back from the cookie
        window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      const giftWrap = get().cart?.items.some((i) => i.giftWrap) ?? false;
      if (await change(() => api<Cart>("/cart/items", { method: "POST", body: { artworkId, qty: 1, giftWrap } }))) {
        set({ drawerOpen: true });
      }
    },
    setQty: async (itemId, qty) => {
      if (qty <= 0) return get().remove(itemId);
      await change(() => api<Cart>(`/cart/items/${itemId}`, { method: "PATCH", body: { qty } }));
    },
    remove: async (itemId) => {
      await change(() => api<Cart>(`/cart/items/${itemId}`, { method: "DELETE" }));
    },
    // The shop charges gift wrap once per order, so every item carries the same choice
    setGiftWrap: async (giftWrap) => {
      await change(async () => {
        let cart = get().cart!;
        for (const item of cart.items) {
          if (item.giftWrap !== giftWrap) cart = await api<Cart>(`/cart/items/${item.id}`, { method: "PATCH", body: { giftWrap } });
        }
        return cart;
      });
    },
    openDrawer: () => set({ drawerOpen: true }),
    closeDrawer: () => set({ drawerOpen: false }),
  };
});

export const cartCount = (cart: Cart | null) => cart?.items.reduce((n, i) => n + i.qty, 0) ?? 0;
