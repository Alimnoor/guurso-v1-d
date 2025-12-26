"use client";

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { z } from "zod";
import { api } from "./axios";
import {
  AccessResponseSchema,
  pickAccessToken,
  ApiError,
  toApiError,
} from "./auth-types";
import { setAccessToken, clearAccessToken, getAccessToken } from "./http";
import { useOtpStore, type OtpPurpose } from "./useOtpStore";

/* ---------------- User Schema ---------------- */
export const UserSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    email: z.string().email().nullable().optional(),
    phone: z.string().nullable().optional(),
    is_verified: z.boolean().optional(),
    is_staff: z.boolean().optional(),
    is_superuser: z.boolean().optional(),
    date_joined: z.string().optional(),
  })
  .passthrough();

export type AuthUser = z.infer<typeof UserSchema> | null;

/* ---------------- Types ---------------- */
type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated" | "error";

type LoginPayload = {
  identifier?: string;
  email?: string;
  phone?: string;
  password: string;
};

type SignupPayload = {
  identifier?: string;
  email?: string;
  phone?: string;
};

export type SignupResult = {
  success: boolean;
  message: string;
  identifier: string | null;
  session_id: string | null;
  channel: string | null;
};

/* ---------------- Utils ---------------- */
function applyAccessToken(token: string | null, set: (fn: any) => void) {
  if (token) {
    setAccessToken(token);
    set((s: AuthState) => ({
      ...s,
      status: "authenticated",
      isAuthenticated: true,
      error: null,
    }));
  } else {
    clearAccessToken();
    set((s: AuthState) => ({
      ...s,
      status: "unauthenticated",
      isAuthenticated: false,
      user: null,
      error: null,
    }));
  }
}

function normalizePurpose(p: unknown): OtpPurpose {
  return p === "signup" ||
    p === "reset" ||
    p === "login" ||
    p === "change_identifier"
    ? (p as OtpPurpose)
    : "signup";
}

/* ---------------- Main Auth Store ---------------- */
interface AuthState {
  status: AuthStatus;
  user: AuthUser;
  error: ApiError | null;
  isAuthenticated: boolean;

  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<SignupResult>;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  setUser: (u: AuthUser) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set, get) => ({
      status: "idle",
      user: null,
      error: null,
      isAuthenticated: Boolean(getAccessToken()),

      /* ---------------- Signup (Registration → OTP) ---------------- */
      async signup(payload: SignupPayload): Promise<SignupResult> {
        set({ status: "loading", error: null });

        try {
          const res = await api.post("/auth/register/", payload);

          // Accept only 200/201 as success
          if (res.status !== 200 && res.status !== 201) {
            const msg = res?.data?.message ?? res.statusText ?? `Unexpected status ${res.status}`;
            throw new Error(msg);
          }

          const { session_id, identifier, channel, success, message } = res?.data ?? {};

          if (!success || !session_id) {
            // backend should provide session_id on success — if not, treat as failure
            const msg = message ?? "Registration did not return OTP session";
            throw new Error(msg);
          }

          // Prime OTP context for Verify page
          useOtpStore.getState().primeOtp({
            session_id,
            identifier,
            channel,
            purpose: "signup",
            created_at: Date.now(),
          });

          set({ status: "idle" }); // signup is not login

          return {
            success: true,
            message: message ?? "OTP sent",
            identifier,
            channel,
            session_id,
          };
        } catch (e: any) {
          const err = toApiError(e);
          set({ status: "error", error: err });
          // Throw so callers can react to failure (avoid resolved false that gets treated as success)
          throw err;
        }
      },

      /* ---------------- Login ---------------- */
      async login(payload: LoginPayload) {
        set({ status: "loading", error: null });

        try {
          const res = await api.post("/auth/login/", payload);
          const token = pickAccessToken(AccessResponseSchema.parse(res.data));
          applyAccessToken(token, set);
          await get().fetchMe();
        } catch (e) {
          const err = toApiError(e);
          applyAccessToken(null, set);
          set({ status: "error", error: err });
          throw err;
        }
      },

      /* ---------------- Refresh token ---------------- */
      async refresh() {
        set({
          status: get().isAuthenticated ? "authenticated" : "loading",
          error: null,
        });

        try {
          const res = await api.post("/auth/refresh/", {});
          const token = pickAccessToken(AccessResponseSchema.parse(res.data));
          applyAccessToken(token, set);
          await get().fetchMe();
        } catch (e) {
          applyAccessToken(null, set);
          set({ status: "unauthenticated", error: toApiError(e) });
        }
      },

      /* ---------------- Logout ---------------- */
      async logout() {
        set({ status: "loading", error: null });

        try {
          await api.post("/auth/logout/", {});
        } finally {
          applyAccessToken(null, set);
        }
      },

      /* ---------------- Fetch User ---------------- */
      async fetchMe() {
        try {
          const res = await api.get("/me/profile/");
          const user = (res?.data ?? null) as AuthUser;
          set((s) => ({ ...s, user }));
        } catch {
          // ignore; handled by interceptor
        }
      },

      setUser(u) {
        set((s) => ({ ...s, user: u }));
      },

      clearError() {
        set((s) => ({ ...s, error: null }));
      },
    }),

    { name: "auth-store" }
  )
);
