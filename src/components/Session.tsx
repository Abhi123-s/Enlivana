"use client";
import { useEffect } from "react";
import { useAuth } from "@/store/auth";
import { useCart } from "@/store/cart";

/** Restores the session when the app opens and keeps the cart in step with who is signed in. */
export function Session() {
  const init = useAuth((s) => s.init);
  const ready = useAuth((s) => s.ready);
  const userId = useAuth((s) => s.user?.id);
  const role = useAuth((s) => s.user?.role);

  useEffect(() => {
    // Left over from the demo version of the site
    for (const key of ["enlivana-ops", "enlivana-cart", "enlivana-auth"]) localStorage.removeItem(key);
    init();
  }, [init]);

  useEffect(() => {
    // Wait until we know who this is. Visitors and buyers have a cart; admins and sellers do not
    if (!ready) return;
    if (!userId || role === "buyer") useCart.getState().load();
    else useCart.getState().reset();
  }, [ready, userId, role]);

  return null;
}
