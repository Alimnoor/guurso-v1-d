"use client"
import React from "react"
import { Input, Button } from "@/app/components/ui"
import { useAuthStore } from "@/app/lib/auth-store"
import { useRouter } from "next/navigation"
import axios from "axios"

export default function Signup() {
  const router = useRouter()
  const signup = useAuthStore((s) => s.signup)

  const [identifier, setIdentifier] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [info, setInfo] = React.useState<string | null>(null)

  React.useEffect(() => {
    setError(null)
    setInfo(null)
  }, [identifier])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const trimmed = identifier.trim()
    if (!trimmed) {
      setError("Please enter your email or phone number.")
      return
    }

    setLoading(true)
    try {
      await signup({ identifier: trimmed })
      // show short success hint then navigate to verify page
      setInfo("OTP sent — check your inbox or phone.")
      setTimeout(() => router.push("/verify-otp"), 700)
    } catch (err: any) {
      // Map axios/Django errors to friendly messages
      let friendly = "Signup failed. Please try again."
      if (axios.isAxiosError(err)) {
        const data = err.response?.data
        friendly = data?.detail ?? data?.message ?? data?.error ?? friendly
      } else if (err instanceof Error) {
        friendly = err.message
      }
      setError(String(friendly))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen grid place-items-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-semibold text-slate-900 text-center">Create your account</h2>
        <p className="mt-2 text-sm text-slate-500 text-center">Enter your email or phone and we'll send a one-time verification code.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">Email or phone</label>
          <Input
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="e.g. you@example.com or +2547xxxxxxxx"
            autoComplete="email"
            className="w-full"
            fullWidth
          />

          {error && (
            <div role="alert" aria-live="assertive" className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded">
              {error}
            </div>
          )}

          {info && (
            <div role="status" className="text-sm text-green-700 bg-green-50 px-3 py-2 rounded">
              {info}
            </div>
          )}

          <div className="pt-2">
            <Button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2">
              {loading && (
                <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" strokeWidth="4" stroke="currentColor" strokeOpacity="0.25" fill="none" />
                  <path d="M22 12a10 10 0 0 0-10-10" strokeWidth="4" stroke="currentColor" strokeLinecap="round" fill="none" />
                </svg>
              )}
              <span>{loading ? "Sending…" : "Create account"}</span>
            </Button>
          </div>
        </form>

        <div className="mt-4 text-center text-sm text-slate-500">
          Already have an account? <a className="text-slate-900 font-medium underline" href="/login">Sign in</a>
        </div>
      </div>
    </main>
  )
}
