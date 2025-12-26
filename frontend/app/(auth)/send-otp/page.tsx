'use client'

import React from 'react'
import { Input, Button } from '@/app/components/ui'
import { sendOtp } from '@/app/lib/otp'
import { useRouter } from 'next/navigation'

export default function SendOtpPage() {
  const [identifier, setIdentifier] = React.useState('')
  const [purpose, setPurpose] = React.useState('register')
  const router = useRouter()

  const handleSendOtp = async () => {
    try {
      const { session_id } = await sendOtp(identifier, purpose)

      localStorage.setItem('otp_session_id', session_id)

      router.push('/verify-otp')
    } catch (err) {
      console.error(err)
      alert('Failed to send OTP')
    }
  }

  return (
    <div className="flex flex-col w-full max-w-sm mx-auto gap-2">
      <Input
        placeholder="Email or Phone"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
      />

      <select
        className="border p-2 rounded"
        value={purpose}
        onChange={(e) => setPurpose(e.target.value)}
      >
        <option value="register">Register</option>
        <option value="reset_password">Reset Password</option>
      </select>

      <Button onClick={handleSendOtp}>Send OTP</Button>
    </div>
  )
}
