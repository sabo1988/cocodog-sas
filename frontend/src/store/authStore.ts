import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User, UserRole } from "../types";

interface AuthState {
  token: string | null;
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      role: null,
      isAuthenticated: false,
      setAuth: (token, user) =>
        set({
          token,
          user,
          role: user.role,
          isAuthenticated: true,
        }),
      setUser: (user) => set({ user, role: user.role }),
      logout: () =>
        set({
          token: null,
          user: null,
          role: null,
          isAuthenticated: false,
        }),
    }),
    { name: "auth-storage" }
  )
);
