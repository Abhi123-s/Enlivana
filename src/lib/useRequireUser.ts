"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";

/** For pages that need a signed-in user: sends everyone else to the login page. */
export function useRequireUser() {
  const { user, ready, signedOutTo } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // "next" is only for someone who did not choose to leave: after "Sign out" the next person starts fresh
    if (ready && !user) router.replace(signedOutTo ?? `/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, signedOutTo, router, pathname]);

  return user;
}
