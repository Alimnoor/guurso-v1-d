// app/services/otp.ts
import { api } from '@/app/lib/axios'

/**
 * Send OTP for registration or password reset.
 * @param identifier - email or phone
 * @param purpose - "register" | "reset_password"
 */
export async function sendOtp(identifier: string, purpose: string) {
  const res = await api.post('/auth/send-otp/', {
    identifier,
    purpose,
  })

  return res.data  // expected: { session_id: "abc123" }
}

/**
 * Verify OTP using session_id + otp
 */
export async function verifyOtp(session_id: string, otp: string) {
  const res = await api.post('/auth/verify-otp/', {
    session_id,
    otp,
  })

  return res.data
}
