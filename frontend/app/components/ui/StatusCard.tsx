"use client";
import React from "react";

export interface StatusCardProps {
  code: number;
  title?: string;
  message?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

export default function StatusCard({
  code,
  title,
  message,
  primaryHref = "/",
  primaryLabel = "Home",
  secondaryHref,
  secondaryLabel,
}: StatusCardProps) {
  const autoTitle = title ?? (code === 403 ? "Forbidden" : code === 410 ? "Link expired" : "Status");
  const autoMessage = message ?? (code === 403 ? "No valid session found. Please request a new code." : code === 410 ? "This link has expired. Request a new code to continue." : "");

  return (
    <main className="min-h-screen grid place-items-center bg-gray-50 p-6">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="text-6xl font-extrabold text-rose-600">{code}</div>
          <h2 className="text-2xl font-semibold mt-3">{autoTitle}</h2>
          <p className="mt-2 text-sm text-slate-600">{autoMessage}</p>

          <div className="mt-6 flex justify-center gap-3">
            <a href={primaryHref} className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-md text-sm">
              {primaryLabel}
            </a>
            {secondaryHref ? (
              <a href={secondaryHref} className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-md text-sm">
                {secondaryLabel}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
