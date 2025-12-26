// Modern OTP Input — Enhanced with Framer Motion
// - Auto-detects when final digit is entered and runs an internal submission flow
// - Supports asynchronous onComplete that returns boolean (true = success, false = failure)
// - Shows animated loader (dots) inside each input while submitting
// - Focus animations that feel good on touch & cursor
// - Success/Failure visual states (green / red)

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type OTPInputProps = {
  length?: number; // number of input boxes (max 6)
  value?: string;
  onChange?: (value: string) => void;
  /**
   * Called when all digits are filled. May return a boolean or Promise<boolean>.
   * If it returns/ resolves `true` component visualizes success, `false` visualizes error.
   */
  onComplete?: (value: string) => void | boolean | Promise<boolean | void>;
  autoFocus?: boolean;
  disabled?: boolean;
  hasError?: boolean; // external error signal
  className?: string;
  inputClassName?: string;
  isNumeric?: boolean;
  /** external submitting control - if provided it will override internal auto-submit visual */
  submitting?: boolean;
  status?: "idle" | "success" | "error";
  onSuccess?: () => void;
  onError?: () => void;
};

export default function OTPInput({
  length = 6,
  value = "",
  onChange,
  onComplete,
  autoFocus = false,
  disabled = false,
  hasError = false,
  className = "",
  inputClassName = "",
  isNumeric = true,
  submitting: externalSubmitting = false,
  status: externalStatus = "idle",
  onSuccess,
  onError,
}: OTPInputProps) {
  const max = Math.min(Math.max(1, length), 6);
  const [values, setValues] = useState<string[]>(() =>
    Array.from({ length: max }, (_, i) => value[i] ?? "")
  );

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [shake, setShake] = useState(false);

  // internal submitting/status when user types last char (only when externalSubmitting not set)
  const [internalSubmitting, setInternalSubmitting] = useState(false);
  const [internalStatus, setInternalStatus] = useState<"idle" | "success" | "error">("idle");

  const submitting = externalSubmitting || internalSubmitting;
  const status = externalStatus !== "idle" ? externalStatus : internalStatus;

  // sync external value
  useEffect(() => {
    const arr = Array.from({ length: max }, (_, i) => value[i] ?? "");
    setValues(arr);
  }, [value, max]);

  // shake on error
  useEffect(() => {
    if (hasError || status === "error") {
      setShake(true);
      const t = setTimeout(() => setShake(false), 480);
      return () => clearTimeout(t);
    }
  }, [hasError, status]);

  // notify parent
  const notifyChange = (next: string[]) => {
    const joined = next.join("");
    onChange?.(joined);
  };

  const focusTo = (i: number) => inputRefs.current[i]?.focus();

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>, i: number) => {
    const raw = e.target.value;
    const char = raw.slice(-1);
    if (isNumeric && char && !/^[0-9]$/.test(char)) return;

    const next = [...values];
    next[i] = char || "";
    setValues(next);
    notifyChange(next);

    if (char && i < max - 1) focusTo(i + 1);

    // if all filled and we are not externally submitting, run internal submit flow
    const allFilled = next.every((c) => c !== "");
    if (allFilled && !externalSubmitting && onComplete) {
      runAutoSubmit(next.join(""));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, i: number) => {
    const key = e.key;
    if (key === "Backspace") {
      if (values[i]) {
        const next = [...values];
        next[i] = "";
        setValues(next);
        notifyChange(next);
        return;
      }
      if (i > 0) focusTo(i - 1);
    }
    if (key === "ArrowLeft" && i > 0) focusTo(i - 1);
    if (key === "ArrowRight" && i < max - 1) focusTo(i + 1);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const txt = e.clipboardData.getData("text").trim();
    if (!txt) return;
    const chars = txt
      .split("")
      .filter((c) => (isNumeric ? /^[0-9]$/.test(c) : true));
    const next = Array.from({ length: max }, (_, i) => chars[i] ?? "");
    setValues(next);
    notifyChange(next);
    // if all filled and not externalSubmitting, run auto submit
    const allFilled = next.every((c) => c !== "");
    if (allFilled && !externalSubmitting && onComplete) runAutoSubmit(next.join(""));
    // focus first empty or last
    const idx = next.indexOf("") === -1 ? max - 1 : next.indexOf("");
    focusTo(idx);
  };

  // Auto submit flow — supports sync/async onComplete
  const runAutoSubmit = async (joined: string) => {
    try {
      setInternalSubmitting(true);
      setInternalStatus("idle");

      const res = onComplete?.(joined);
      if (res instanceof Promise) {
        const val = await res;
        // treat boolean true as success, false as failure, undefined as success (caller may redirect)
        const ok = val === undefined ? true : Boolean(val);
        if (ok) {
          setInternalStatus("success");
          onSuccess?.();
        } else {
          setInternalStatus("error");
          onError?.();
        }
      } else {
        // sync return
        const ok = res === undefined ? true : Boolean(res);
        if (ok) {
          setInternalStatus("success");
          onSuccess?.();
        } else {
          setInternalStatus("error");
          onError?.();
        }
      }
    } catch (err) {
      setInternalStatus("error");
      onError?.();
    } finally {
      setInternalSubmitting(false);
      // clear visual success after short delay so user sees it
      if (internalStatus === "success") {
        setTimeout(() => setInternalStatus("idle"), 900);
      }
    }
  };

  const borderState = (s: "idle" | "success" | "error") => {
    if (s === "success") return "border-green-500 ring-2 ring-green-100";
    if (s === "error") return "border-red-500 ring-2 ring-red-100";
    return "border-gray-200 focus:ring-2 focus:ring-blue-200";
  };

  // small helper variants for framer
  const glow = {
    initial: { opacity: 0 },
    animate: { opacity: 1, boxShadow: "0 8px 28px rgba(59,130,246,0.18)" },
    exit: { opacity: 0 },
  } as const;

  return (
    <div className={`flex gap-3 justify-center ${className}`}>
      <style>{`
        @keyframes otp-shake {0%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}100%{transform:translateX(0)}}
        .otp-shake { animation: otp-shake 420ms cubic-bezier(.36,.07,.19,.97); }
        @keyframes otp-caret { 0%{opacity:1} 50%{opacity:0} 100%{opacity:1} }
        .otp-caret { animation: otp-caret 1s steps(2, start) infinite; }
      `}</style>

      {Array.from({ length: max }, (_, i) => {
        const isError = status === "error" || hasError || internalStatus === "error";
        const isSuccess = status === "success" || internalStatus === "success";

        // Submitting state shows animated dots inside input boxes
        if (submitting) {
          return (
            <motion.div
              key={i}
              className={`h-14 w-14 rounded-xl border flex items-center justify-center bg-white ${
                isSuccess
                  ? "border-green-400"
                  : isError
                  ? "border-red-400"
                  : "border-gray-300"
              } ${shake ? "otp-shake" : ""}`}
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <div className="flex items-center justify-center gap-1">
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    style={{ display: "inline-block" }}
                    className={`h-2 w-2 rounded-full ${
                      isSuccess ? "bg-green-500" : isError ? "bg-red-500" : "bg-gray-400"
                    }`
                    }
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 0.7, repeat: Infinity, delay: d * 0.12 }}
                  />
                ))}
              </div>
            </motion.div>
          );
        }

        return (
          <motion.div
            key={i}
            className={`relative ${shake ? "otp-shake" : ""}`}
            initial={{ scale: 1 }}
            animate={focusedIndex === i ? { scale: 1.08 } : { scale: 1 }}
            transition={{ type: "spring", stiffness: 340, damping: 20 }}
          >
            <motion.input
              ref={(el) => (inputRefs.current[i] = el)}
              type={isNumeric ? "tel" : "text"}
              inputMode={isNumeric ? "numeric" : "text"}
              pattern={isNumeric ? "[0-9]*" : undefined}
              maxLength={1}
              disabled={disabled}
              value={values[i] ?? ""}
              onChange={(e) => handleInput(e, i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              onPaste={handlePaste}
              onFocus={() => setFocusedIndex(i)}
              onBlur={() => setFocusedIndex(null)}
              aria-label={`OTP digit ${i + 1}`}
              className={`h-14 w-14 text-center text-xl font-semibold rounded-xl bg-white transition-all border ${
                borderState(isSuccess ? "success" : isError ? "error" : "idle")
              } focus:outline-none shadow-sm ${inputClassName}`}
              autoFocus={autoFocus && i === 0}
            />

            {/* Focus glow — both touch tap and cursor get same effect */}
            <AnimatePresence>
              {focusedIndex === i && (
                <motion.span
                  className="absolute inset-0 rounded-xl pointer-events-none"
                  initial="initial"
                  animate="animate"
                  exit="initial"
                  variants={glow}
                  transition={{ duration: 0.22 }}
                />
              )}
            </AnimatePresence>

            {/* Tiny blinking caret for empties (gives a more tactile feel on touch) */}
            {focusedIndex === i && !values[i] && (
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[50%] h-6 w-px bg-gray-600 otp-caret pointer-events-none" />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

export type { OTPInputProps };
