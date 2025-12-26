"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type OtpPurpose =
  | "signup"
  | "reset"
  | "login"
  | "change_identifier"
  | string;

export interface OtpContext {
  session_id: string | null;
  identifier: string | null;
  channel: string | null;      // email | sms | null
  purpose: OtpPurpose | null;
  created_at: number | null;   // timestamp stored when OTP generated
}

interface OtpState extends OtpContext {
  /** Save context after register/reset/login sends OTP */
  primeOtp: (ctx: OtpContext) => void;

  /** Update identifier if user edits email/phone */
  updateIdentifier: (identifier: string) => void;

  /** Clear after successful verification */
  clearOtp: () => void;
}

export const useOtpStore = create<OtpState>()(
  persist(
    (set) => ({
      session_id: null,
      identifier: null,
      channel: null,
      purpose: null,
      created_at: null,

      /** Save OTP verification context */
      primeOtp: (ctx) =>
        set({
          session_id: ctx.session_id,
          identifier: ctx.identifier,
          channel: ctx.channel ?? null,
          purpose: ctx.purpose ?? "signup",
          created_at: ctx.created_at ?? Date.now(),
        }),

      /** If user edits input */
      updateIdentifier: (identifier) =>
        set({
          identifier,
        }),

      /** After successful verification */
      clearOtp: () =>
        set({
          session_id: null,
          identifier: null,
          channel: null,
          purpose: null,
          created_at: null,
        }),
    }),

    {
      name: "otp-context",
      storage: createJSONStorage(() => sessionStorage),

      /** Persist only the safe context (no functions) */
      partialize: (state) => ({
        session_id: state.session_id,
        identifier: state.identifier,
        channel: state.channel,
        purpose: state.purpose,
        created_at: state.created_at,
      }),
    }
  )
);
