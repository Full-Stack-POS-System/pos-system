"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiClient, USE_MOCK } from "@/lib/api-client";
import type { Role, User } from "@/types";

export interface RbacCapabilities {
  role: string;
  label?: string;
  grantAll?: boolean;
  routes?: string[];
  capabilities?: Record<string, string[]>;
}

interface AuthState {
  user: User | null;
  rbac: RbacCapabilities | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginWithApi: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginWithMeakeaSso: (code: string, appId?: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  setRole: (role: Role) => void;
}

const DEMO_USERS: Record<string, User> = {
  "admin@pos.example": { id: "emp_1", name: "Sim Sintheng", email: "admin@pos.example", role: "ADMIN" },
  "manager@pos.example": { id: "emp_2", name: "Chenda Pich", email: "manager@pos.example", role: "MANAGER" },
  "staff@pos.example": { id: "emp_3", name: "Vanna Heng", email: "staff@pos.example", role: "STAFF" },
  "cashier@pos.example": { id: "emp_3", name: "Vanna Heng", email: "cashier@pos.example", role: "STAFF" },
  "staff1@pos.example": { id: "staff_1", name: "Staff 1", email: "staff1@pos.example", role: "STAFF" },
  "staff2@pos.example": { id: "staff_2", name: "Staff 2", email: "staff2@pos.example", role: "STAFF" },
};

function saveToken(token?: string) {
  if (typeof window !== "undefined") {
    if (token) window.localStorage.setItem("pos_token", token);
    else window.localStorage.removeItem("pos_token");
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      rbac: null,
      login: (email, password) => {
        const user = DEMO_USERS[email.trim().toLowerCase()];
        if (!user || password.length < 4) return { ok: false, error: "Invalid email or password" };
        set({ user });
        return { ok: true };
      },
      loginWithApi: async (email, password) => {
        if (USE_MOCK) {
          return get().login(email, password);
        }
        try {
          const res = await apiClient.post<{ token: string; user: User; rbac?: RbacCapabilities }>(
            "/auth/login",
            { email, password },
          );
          saveToken(res.data.token);
          set({ user: res.data.user, rbac: res.data.rbac ?? null });
          return { ok: true };
        } catch (err: unknown) {
          // Fallback to local demo users if backend account doesn't exist in starter demo
          const demo = DEMO_USERS[email.trim().toLowerCase()];
          if (demo && password.length >= 4) {
            set({ user: demo, rbac: null });
            return { ok: true };
          }
          const msg =
            (err as { response?: { data?: { message?: string; error?: string } } })?.response?.data
              ?.message ??
            (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
            "Invalid email or password";
          return { ok: false, error: msg };
        }
      },
      loginWithMeakeaSso: async (code, appId) => {
        try {
          const res = await apiClient.post<{ token: string; user: User; rbac?: RbacCapabilities }>(
            "/auth/meakea/exchange",
            { code, appId },
          );
          saveToken(res.data.token);
          set({ user: res.data.user, rbac: res.data.rbac ?? null });
          return { ok: true };
        } catch (err: unknown) {
          const msg =
            (err as { response?: { data?: { message?: string; error?: string } } })?.response?.data
              ?.message ??
            (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
            "Meakea SSO verification failed";
          return { ok: false, error: msg };
        }
      },
      logout: () => {
        saveToken(undefined);
        set({ user: null, rbac: null });
      },
      setRole: (role) => {
        const u = get().user;
        if (u) set({ user: { ...u, role } });
      },
    }),
    { name: "pos-auth" },
  ),
);
