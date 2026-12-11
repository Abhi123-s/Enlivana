"use client";
import { create } from "zustand";
import { api, ApiError, errorMessage } from "@/lib/api";
import { readGuestCart, saveGuestCart, type GuestCart } from "@/lib/guestCart";
import type { Cart } from "@/lib/types";
import { useAuth } from "./auth";
import { useUI } from "./ui";

/**
 * A signed-in buyer's cart lives in the database. A visitor's cart lives in the browser (lib/guestCart)
 * and moves into the database when they register or sign in. This store keeps the latest priced copy.
 * For a visitor, an item's id is the artwork id.
 */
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

const signedIn = () => !!useAuth.getState().user;
const priceGuestCart = (guest: GuestCart) => api<Cart>("/cart/preview", { method: "POST", body: guest });

/** Moves the visitor's cart into the account that has just signed in. */
async function moveGuestCart() {
  const guest = readGuestCart();
  if (!guest.items.length) return;
  const saved = await api<Cart>("/cart");
  for (const line of guest.items) {
    const existing = saved.items.find((i) => i.artworkId === line.artworkId);
    try {
      // Keep the larger quantity: adding the two would double a piece chosen both times
      if (!existing) await api("/cart/items", { method: "POST", body: { ...line, giftWrap: guest.giftWrap } });
      else if (line.qty > existing.qty) await api(`/cart/items/${existing.id}`, { method: "PATCH", body: { qty: line.qty } });
    } catch (err) {
      // Sold out or withdrawn: drop it. Anything else: keep the rest for the next try
      if (!(err instanceof ApiError) || (err.status !== 404 && err.status !== 409)) throw err;
      useUI.getState().notify("One artwork in your cart is no longer available", "error");
    }
    const left = readGuestCart();
    saveGuestCart({ ...left, items: left.items.filter((i) => i.artworkId !== line.artworkId) });
  }
}

// Two loads at once must not move the same items twice
let moving: Promise<void> | null = null;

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

  // Applies a change to the visitor's cart, and saves it only if the API can price it
  const changeGuest = (edit: (guest: GuestCart) => GuestCart, mustBeAvailable?: number) =>
    change(async () => {
      const next = edit(readGuestCart());
      const cart = await priceGuestCart(next);
      if (mustBeAvailable && !cart.items.find((i) => i.artworkId === mustBeAvailable)?.available) {
        throw new Error("Not enough stock for that quantity");
      }
      // The API leaves out artworks that are no longer on sale, so forget those too
      saveGuestCart({ ...next, items: next.items.filter((line) => cart.items.some((i) => i.artworkId === line.artworkId)) });
      return cart;
    });

  const withQty = (guest: GuestCart, artworkId: number, qty: number): GuestCart => ({
    ...guest,
    items: guest.items.some((i) => i.artworkId === artworkId)
      ? guest.items.map((i) => (i.artworkId === artworkId ? { artworkId, qty } : i))
      : [...guest.items, { artworkId, qty }],
  });

  return {
    cart: null,
    drawerOpen: false,
    busy: false,
    load: async () => {
      try {
        if (!signedIn()) {
          const guest = readGuestCart();
          const cart = await priceGuestCart(guest);
          if (!signedIn()) set({ cart });
          return;
        }
        if (readGuestCart().items.length) {
          set({ cart: null }); // the visitor's item ids mean nothing to the account's cart
          moving ??= moveGuestCart().finally(() => {
            moving = null;
          });
          await moving.catch((err) => useUI.getState().notify(errorMessage(err), "error"));
        }
        set({ cart: await api<Cart>("/cart") });
      } catch (err) {
        useUI.getState().notify(errorMessage(err), "error");
      }
    },
    reset: () => set({ cart: null, drawerOpen: false }),
    add: async (artworkId) => {
      let added: boolean;
      if (signedIn()) {
        const giftWrap = get().cart?.items.some((i) => i.giftWrap) ?? false;
        added = await change(() => api<Cart>("/cart/items", { method: "POST", body: { artworkId, qty: 1, giftWrap } }));
      } else {
        const qty = (readGuestCart().items.find((i) => i.artworkId === artworkId)?.qty ?? 0) + 1;
        added = await changeGuest((guest) => withQty(guest, artworkId, qty), artworkId);
      }
      if (added) set({ drawerOpen: true });
    },
    setQty: async (itemId, qty) => {
      if (qty <= 0) return get().remove(itemId);
      if (signedIn()) await change(() => api<Cart>(`/cart/items/${itemId}`, { method: "PATCH", body: { qty } }));
      else {
        const current = readGuestCart().items.find((i) => i.artworkId === itemId)?.qty ?? 0;
        // Only an increase needs a stock check; going down must always work
        await changeGuest((guest) => withQty(guest, itemId, qty), qty > current ? itemId : undefined);
      }
    },
    remove: async (itemId) => {
      if (signedIn()) await change(() => api<Cart>(`/cart/items/${itemId}`, { method: "DELETE" }));
      else await changeGuest((guest) => ({ ...guest, items: guest.items.filter((i) => i.artworkId !== itemId) }));
    },
    // The shop charges gift wrap once per order, so every item carries the same choice
    setGiftWrap: async (giftWrap) => {
      if (!signedIn()) {
        await changeGuest((guest) => ({ ...guest, giftWrap }));
        return;
      }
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
