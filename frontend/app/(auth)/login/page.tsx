"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/app/lib/auth-store";
import type { ApiError } from "@/app/lib/auth-types";
import Image from "next/image";
import axios from "axios";

import { Input, Button, Link } from "@/app/components/ui";
import { LockIcon, MailIcon, CheckCircle } from "lucide-react";
import guurso from "@/public/guurso-logo-2.svg";

export default function LoginPage() {
  const router = useRouter();
  const search = useSearchParams();

  const status = useAuthStore((s) => s.status);
  const login = useAuthStore((s) => s.login);
  const clearError = useAuthStore((s) => s.clearError);
  const storeError = useAuthStore((s) => s.error);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  const redirectTo = search.get("redirect") || "/user";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);
    clearError();
    setInfo(null)
    if (!identifier || !password) {
      setLocalError("Please enter both identifier and password.");
      return;
    }

    setLoading(true);
    try {
      await login({ identifier, password });
      setInfo("Login successful — redirecting…");
      // small delay so user sees feedback
      setTimeout(() => router.replace(redirectTo), 600);
    } catch (err) {
      const e = err as ApiError | unknown;
      let friendly = "Login failed. Please try again.";
      if (axios.isAxiosError(e)) {
        const data = e.response?.data;
        friendly = data?.detail ?? data?.message ?? data?.error ?? friendly;
      } else if (e && typeof e === "object" && (e as any).message) {
        friendly = (e as any).message;
      }
      setLocalError(friendly);
    } finally {
      setLoading(false);
    }
  }

  const working = loading || status === "loading";

  return (
 <main className="flex min-h-screen bg-linear-to-b from-gray-50 to-gray-100 items-center justify-center px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8 flex flex-col gap-6"
      >
        {/* Logo */}
        <div className="flex justify-center">
          <Image
            src={guurso}
            width={160}
            alt="Guurso Logo"
            className="object-contain"
            priority
          />
        </div>

        {/* Inputs */}
        <div className="flex flex-col gap-4">
          <Input
            color="success"
            leftIcon={<MailIcon className="w-5 h-5 text-gray-400" />}
            placeholder="Enter your email"
            size="lg"
            fullWidth
            type="email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="rounded-lg"
          />
          <Input
            color="primary"
            leftIcon={<LockIcon className="w-5 h-5 text-gray-400" />}
            placeholder="Enter your password"
            size="lg"
            fullWidth
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg"
          />
        </div>

        {/* Login Button */}
        <Button
          type="submit"
          color="primary"
          size="lg"
          radius="full"
          className="w-full mt-2 font-semibold"
          iconLeft={<LockIcon className="w-4 h-4" />}
          disabled={working}
        >
          {working ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" strokeWidth="4" stroke="currentColor" strokeOpacity="0.25" fill="none" />
                <path d="M22 12a10 10 0 0 0-10-10" strokeWidth="4" stroke="currentColor" strokeLinecap="round" fill="none" />
              </svg>
              <span>Signing in…</span>
            </span>
          ) : (
            "Log in"
          )}
        </Button>

        {info && (
          <div className="mt-2 flex items-center justify-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded">
            <CheckCircle className="w-4 h-4" />
            <span>{info}</span>
          </div>
        )}

        {/* Error */}
        {(localError || storeError) && (
          <div
            role="alert"
            className="bg-red-100 text-red-800 p-3 rounded-lg text-sm text-center"
          >
            {localError || storeError?.message}
          </div>
        )}

        {/* Links */}
        <div className="flex flex-col items-center text-sm mt-2 space-y-3">
          <Link
            href="/forget-password"
            className="text-gray-600 hover:text-gray-800 transition"
          >
            Forgot password?
          </Link>
          <hr className="w-2/3 border-gray-200" />
          <span>
            Don't have an account?{" "}
            <Link href="/signup" className="text-primary font-semibold hover:underline">
              Sign up
            </Link>
          </span>
        </div>
      </form>
    </main>
  );
}
