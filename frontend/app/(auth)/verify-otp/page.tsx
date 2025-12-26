
'use client'

import React from 'react'
import {OTPInput, OTPCounter, TextLink } from '@/app/components/ui/cc/index'
import { api } from '@/app/lib/axios'
import { useOtpStore } from '@/app/lib/useOtpStore'
import axios, { AxiosError } from 'axios'
import { useRouter } from 'next/navigation'

export default function VerifyExample() {
  const [otp, setOtp] = React.useState('')
  const [hasError, setHasError] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const router = useRouter()

  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  const session_id = useOtpStore((s) => s.session_id)
  const identifier = useOtpStore((s) => s.identifier)

  // client-side status: show a big status card when no session exists
  const clientStatus = !session_id ? 403 : null

  const [canResend, setCanResend] = React.useState(false)
  const [ttl, setTtl] = React.useState(60) // default 60s for demo

  const onComplete = async (value: string) => {
    // Auto-submit OTP when last digit entered
    setSubmitting(true)
    setHasError(false)
    setErrorMessage(null)

    if (!session_id) {
      setErrorMessage('No OTP session found. Please request a new code.')
      setHasError(true)
      setSubmitting(false)
      return
    }

    try {
      const res = await api.post('/auth/verify-otp/', {
        session_id,
        otp: value,
      })

      if (res.status === 200) {
        // success — store password token (short-lived) and redirect to set-password
        setSuccess(true)
        try {
          // res.data expected: { token: string, ttl: number }
          const data = res.data || {}
          const ttl = typeof data.ttl === 'number' ? data.ttl : null
          const token = data.token ?? data?.pw_token ?? data?.token_value ?? null
          if (token && ttl) {
            const exp = Math.floor(Date.now() / 1000) + ttl
            sessionStorage.setItem('pw_token', JSON.stringify({ token, ttl, exp }))
          } else if (data.token) {
            sessionStorage.setItem('pw_token', JSON.stringify({ token: data.token, ttl: data.ttl ?? null, exp: null }))
          }
        } catch (e) {
          // ignore storage errors
        }

        // small delay so user sees the success state
        setTimeout(() => {
          router.push('/set-password')
        }, 700)
      } else {
        setHasError(true)
        setErrorMessage('Verification failed. Please try again.')
      }
    } catch (err) {
      console.error('verify error', err)
      let friendly = 'Unable to verify the code. Please try again.'
      if (axios.isAxiosError(err)) {
        const ae = err as AxiosError<any>
        const data = ae.response?.data
        const serverMsg = data?.detail ?? data?.message ?? data?.error
        if (serverMsg) friendly = String(serverMsg)
        else if (ae.code === 'ECONNABORTED') friendly = 'Request timed out. Check your connection.'
      } else if (err instanceof Error) {
        friendly = err.message
      }
      setHasError(true)
      setErrorMessage(friendly)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCounterComplete = () => {
    setCanResend(true)
  }

  const handleVerify = async ()=>{
    // kept for explicit/manual verification if needed
    if (!session_id) return
    setSubmitting(true)
    try {
      const res = await api.post('/auth/verify-otp/', { session_id, otp })
      if (res.status === 200) {
        setSuccess(true)
        sessionStorage.setItem('pw_token', JSON.stringify(res.data));
        setTimeout(() => router.push('/set-password'), 700)
      }
    } catch (err) {
      // handled below by onComplete logic elsewhere
    } finally {
      setSubmitting(false)
    }

  }

  const handleResend = async (e?: React.MouseEvent) => {
    if (!canResend) return
    setCanResend(false)
    setErrorMessage(null)

    try {
      if (!identifier) throw new Error('No identifier available to resend OTP')

      const res = await api.post('/auth/send-otp/', {
        identifier,
        purpose: 'signup',
      })

      const data = res.data || {}
      if (typeof data.ttl === 'number') setTtl(data.ttl)
      else setTtl(60)
    } catch (err) {
      console.error('resend error', err)
      let friendly = 'Unable to resend OTP. Please try again later.'
      if (axios.isAxiosError(err)) {
        const ae = err as AxiosError<any>
        const data = ae.response?.data
        const serverMsg = data?.detail ?? data?.message ?? data?.error
        if (serverMsg) friendly = String(serverMsg)
      } else if (err instanceof Error) {
        friendly = err.message
      }
      setErrorMessage(friendly)
      setCanResend(true)
    }
  }

  if (clientStatus) {
    const StatusCard = require("@/app/components/ui/StatusCard").default;
    return (
      <StatusCard
        code={clientStatus}
        primaryHref="/signup"
        primaryLabel="Request new code"
        secondaryHref="/login"
        secondaryLabel="Back to login"
      />
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-b from-white to-slate-50 px-4">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-md border border-slate-100 rounded-2xl shadow-lg p-6 sm:p-8">
        <header className="mb-4 text-center">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900">Verify your account</h1>
          <p className="mt-2 text-sm text-slate-500">We sent a one-time code to <span className="font-medium text-slate-700">{identifier ?? 'your contact'}</span>. Please wait for the code to arrive and enter it below.</p>
        </header>

        <main className="flex flex-col items-center gap-4">
          <OTPInput
            length={6}
            value={otp}
            onChange={(v: string) => { setOtp(v); setHasError(false); setErrorMessage(null) }}
            onComplete={onComplete}
            autoFocus
            hasError={hasError}
            submitting={submitting}
          />

          {success ? (
            <div className="flex items-center gap-3 mt-2 text-green-700">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-sm font-medium">Verified — redirecting…</span>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <OTPCounter ttl={ttl} onComplete={handleCounterComplete} />
              <TextLink enabled={canResend} onClick={handleResend} className="ml-2">Resend</TextLink>
            </div>
          )}

          {errorMessage && (
            <div role="alert" aria-live="assertive" className="mt-3 w-full text-sm text-red-600 bg-red-50 px-3 py-2 rounded-md text-center">
              {errorMessage}
            </div>
          )}

          <div className="mt-4 w-full">
            <button
              type="button"
              onClick={handleVerify}
              disabled={submitting || success}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting ? (
                <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="4" stroke="currentColor" strokeOpacity="0.25" fill="none"/><path d="M22 12a10 10 0 0 0-10-10" strokeWidth="4" stroke="currentColor" strokeLinecap="round" fill="none"/></svg>
              ) : null}
              <span>{success ? 'Verified' : 'Verify'}</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  )
}