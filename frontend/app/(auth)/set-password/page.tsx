"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Input, Button } from "@/app/components/ui";
import { api } from "@/app/lib/axios";
import { Eye, EyeOff } from "lucide-react";
function validatePassword(pw: string) {
  const min = pw.length >= 8;
  const upper = /[A-Z]/.test(pw);
  const lower = /[a-z]/.test(pw);
  const digit = /\d/.test(pw);
  const special = /[^A-Za-z0-9]/.test(pw);
  return min && upper && lower && digit && special;
}

export default function SetPasswordPage() {
  const router = useRouter();

  const [token, setToken] = React.useState<string | null>(null);
  const [exp, setExp] = React.useState<number | null>(null);
  const [remaining, setRemaining] = React.useState<number | null>(null);

  // ✅ Read token/exp directly from URL on first mount
  React.useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get("token");
    const e = Number(sp.get("exp"));

    if (t) {
      setToken(t);
      setExp(Number.isFinite(e) ? e : null);

      // Optional: hide token from URL AFTER we captured it
      setTimeout(() => {
        window.history.replaceState({}, "", window.location.pathname);
      }, 0);
      return
    }

    // Fallback: read from sessionStorage (set by verify page)
    try {
      const raw = sessionStorage.getItem('pw_token')
      if (raw) {
        const obj = JSON.parse(raw)
        if (obj?.token) {
          setToken(obj.token)
          if (typeof obj.exp === 'number') setExp(obj.exp)
          else if (typeof obj.ttl === 'number') setExp(Math.floor(Date.now() / 1000) + obj.ttl)
        }
      }
    } catch (err) {
      // ignore parse errors
    }
  }, []);

  // Countdown + auto-redirect on expiry
  React.useEffect(() => {
    if (!exp) return;
    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      const rem = exp - now;
      setRemaining(rem);
      // don't auto-redirect; show a friendly status page so users who
      // open the link directly can see the HTTP status and next steps.
      // The backend will still return 410/404 if an API call is made.
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [exp, router]);

  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [showPw, setShowPw] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const validPw = validatePassword(password);
  const matches = password === confirm;
  const expired = remaining !== null && remaining <= 0;
  const canSubmit = !!token && !expired && validPw && matches && !loading;

  // Determine client-side status to show when token is missing or expired
  const clientStatus = !token ? 403 : expired ? 410 : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return setError("Missing token. Please restart verification.");
    if (!validPw) return setError("Password does not meet requirements.");
    if (!matches) return setError("Passwords do not match.");

    setLoading(true);
    setError(null);
    try {
      await api.post("/auth/set-password/", { token, password });
      try { sessionStorage.removeItem('pw_token') } catch (_) {}
      router.replace("/login?set=1");
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 410 || status === 404) return router.replace("/404");
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        "Failed to set password.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (clientStatus) {
    const primaryHref = "/signup";
    const secondaryHref = "/login";
    // lazy-load component to avoid import mismatch
    const StatusCard = require("@/app/components/ui/StatusCard").default;
    return (
      <StatusCard
        code={clientStatus}
        primaryHref={primaryHref}
        primaryLabel="Request new code"
        secondaryHref={secondaryHref}
        secondaryLabel="Back to login"
      />
    );
  }

  return (
    <main className="min-h-screen grid place-items-center bg-gray-100 p-6">
      <form onSubmit={handleSubmit} className="max-w-sm w-full bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-6 text-center">Set Password</h1>

        {/* Optional: show time left */}
        {exp && remaining !== null && remaining > 0 && (
          <p className="mb-3 text-xs text-gray-500">
            Link expires in {String(Math.floor(remaining / 60)).padStart(2, "0")}:
            {String(remaining % 60).padStart(2, "0")}
          </p>
        )}

        {!token && (
          <p className="mb-3 text-sm text-red-600">
            No token found. Please open the link from your email again.
          </p>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">New password</label>
            <Input
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full"
              autoComplete="new-password"
              fullWidth
              rightIcon={(
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="p-1 rounded-md text-gray-500 hover:text-gray-700"
                >
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              )}
            />
            <p className="mt-1 text-xs text-gray-500">
              8+ chars, upper, lower, number, and symbol.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Confirm password</label>
            <Input
              type={showPw ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              className="w-full"
              autoComplete="new-password"
              fullWidth
              rightIcon={(
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="p-1 rounded-md text-gray-500 hover:text-gray-700"
                >
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              )}
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <Button type="submit" disabled={!canSubmit} className="w-full">
            {loading ? "Setting…" : "Set password"}
          </Button>
        </div>
      </form>
    </main>
  );
}
