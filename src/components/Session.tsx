"use client";
import { useEffect } from "react";
import { useAuth } from "@/store/auth";
import { useCart } from "@/store/cart";

/** Restores the session when the app opens and keeps the cart in step with who is signed in. */
export function Session() {
  const init = useAuth((s) => s.init);
  const userId = useAuth((s) => s.user?.id);
  const role = useAuth((s) => s.user?.role);

  useEffect(() => {
    // Left over from the demo version of the site
    for (const key of ["enlivana-ops", "enlivana-cart", "enlivana-auth"]) localStorage.removeItem(key);
    init();
  }, [init]);

  useEffect(() => {
    // Only buyers have a cart; admin and seller pages should not call it
    if (userId && role === "buyer") useCart.getState().load();
    else useCart.getState().reset();
  }, [userId, role]);

  return null;
}
