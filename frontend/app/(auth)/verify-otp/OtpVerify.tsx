"use client"
import React, { useEffect, useState } from "react";
import { api}  from "@/app/lib/axios";
export default function OtpVerify({ identifier, purpose = "signup" }: { identifier: string, purpose?: string }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const s = sessionStorage.getItem("otp_session_id");
    if (s) {
      setSessionId(s);
      // optionally fetch TTL from server, for demo we start 300
    }
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionId]);

  async function sendOtp() {
    setSending(true);
    setMessage("");
    try {
      const res = await api.get("/auth/otp/send/");
      const data = res.data;
      sessionStorage.setItem("otp_session_id", data.session_id);
      setSessionId(data.session_id);
      setSecondsLeft(data.expires_in || 300);
      setMessage("OTP sent");
    } catch (err: any) {
      setMessage(err?.response?.data?.detail || err?.message || "Failed to send OTP");
    } finally {
      setSending(false);
    }
  }

  async function verifyOtp() {
    if (!sessionId) {
      setMessage("No OTP session. Request OTP first.");
      return;
    }
    try {
      const res = await api.post("/auth/otp/verify/", { session_id: sessionId, otp });
      // assume backend returns success boolean or 200
      setMessage("Verified! Redirecting...");
      // do login / store token etc.
    } catch (err: any) {
      setMessage(err?.response?.data?.detail || err?.message || "Verify failed");
    }
  }

  function handleResend() {
    // reuse sendOtp
    sendOtp();
  }

  return (
    <div className="max-w-md mx-auto p-4">
      <h2 className="text-xl font-semibold">Verify {identifier}</h2>
      <div className="mt-4">
        <button onClick={sendOtp} disabled={sending} className="px-4 py-2 rounded bg-blue-600 text-white">
          {sessionId ? "Resend OTP" : "Send OTP"}
        </button>
      </div>

      {sessionId && (
        <>
          <div className="mt-4">
            <label>OTP</label>
            <input value={otp} onChange={e => setOtp(e.target.value)} className="w-full border p-2 rounded" />
          </div>

          <div className="flex gap-2 mt-3">
            <button onClick={verifyOtp} className="px-4 py-2 rounded bg-green-600 text-white">Verify</button>
            <button onClick={handleResend} className="px-4 py-2 rounded border">Resend</button>
          </div>

          <div className="mt-2 text-sm text-gray-600">
            {secondsLeft > 0 ? `Expires in ${Math.floor(secondsLeft/60)}:${String(secondsLeft%60).padStart(2,'0')}` : "Expired"}
          </div>
        </>
      )}

      {message && <div className="mt-4 text-red-600">{message}</div>}
    </div>
  )
}
