import { create } from "zustand";
import { AUTH_COOKIE_MAX_AGE_SECONDS, TOKEN_KEY } from "@/lib/constants";

type AuthState = {
  token: string | null;
  setToken: (token: string | null) => void;
};

function syncAuthCookie(token: string | null) {
  if (typeof document === "undefined") return;
  if (token) {
    document.cookie = `${TOKEN_KEY}=${encodeURIComponent(token)}; path=/; max-age=${AUTH_COOKIE_MAX_AGE_SECONDS}; samesite=lax`;
  } else {
    document.cookie = `${TOKEN_KEY}=; path=/; max-age=0`;
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  setToken: (token) => {
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
      syncAuthCookie(token);
    }
    set({ token });
  },
}));
