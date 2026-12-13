"use client";
import { create } from "zustand";
import { useUI } from "@/store/ui";
import { api, refreshSession, setAccessToken, setSignedOutHandler, type Session, type User } from "@/lib/api";

export type { User };
export const homeForRole = (role: User["role"]) => ({ admin: "/admin", seller: "/seller", buyer: "/" })[role];

interface AuthState {
  user: User | null;
  /** False until we have asked the API whether the browser still has a session. */
  ready: boolean;
  /** The login page to show after "Sign out". Null if signed in, or if the session ended by itself. */
  signedOutTo: string | null;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  adminLogin: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  setName: (name: string) => void;
  /** Resolves with the login page to open. */
  logout: () => Promise<string>;
}

export const useAuth = create<AuthState>()((set, get) => {
  const start = ({ user, accessToken }: Session) => {
    setAccessToken(accessToken);
    set({ user, ready: true, signedOutTo: null });
    return user;
  };
  setSignedOutHandler(() => set({ user: null }));

  return {
    user: null,
    ready: false,
    signedOutTo: null,
    init: async () => {
      try {
        const session = await refreshSession();
        set({ user: session?.user ?? null, ready: true });
      } catch {
        set({ user: null, ready: true }); // API unreachable: behave as signed out, but say why
        useUI.getState().notify("Cannot reach the server. Please check your connection and reload.", "error");
      }
    },
    login: async (email, password) => start(await api<Session>("/auth/login", { method: "POST", body: { email, password } })),
    adminLogin: async (email, password) => start(await api<Session>("/auth/admin/login", { method: "POST", body: { email, password } })),
    register: async (name, email, password) =>
      start(await api<Session>("/auth/register", { method: "POST", body: { name, email, password } })),
    changePassword: async (currentPassword, newPassword) => {
      start(await api<Session>("/auth/change-password", { method: "POST", body: { currentPassword, newPassword } }));
    },
    setName: (name) => set((s) => ({ user: s.user ? { ...s.user, name } : null })),
    logout: async () => {
      // If this fails the session cookie is still valid, so the caller must report it
      await api("/auth/logout", { method: "POST" });
      const signedOutTo = get().user?.role === "admin" ? "/admin/login" : "/login";
      setAccessToken(null);
      set({ user: null, signedOutTo });
      return signedOutTo;
    },
  };
});
