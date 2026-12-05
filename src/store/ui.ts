"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Currency } from "@/lib/format";

export type ToastType = "success" | "error" | "info";
export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

let nextId = 1;

interface UIState {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  menuOpen: boolean;
  setMenu: (v: boolean) => void;
  toasts: Toast[];
  /** Shows a pop-up message. Pass "error" for failures so it is red and stays longer. */
  notify: (message: string, type?: ToastType) => void;
  dismissToast: (id: number) => void;
}

export const useUI = create<UIState>()(
  persist(
    (set) => ({
      currency: "INR",
      setCurrency: (currency) => set({ currency }),
      menuOpen: false,
      setMenu: (menuOpen) => set({ menuOpen }),
      toasts: [],
      notify: (message, type = "success") =>
        set((s) => ({ toasts: [...s.toasts.filter((t) => t.message !== message).slice(-3), { id: nextId++, message, type }] })),
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    { name: "enlivana-ui", partialize: (s) => ({ currency: s.currency }) },
  ),
);
