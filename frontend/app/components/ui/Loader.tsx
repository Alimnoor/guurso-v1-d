
// =============================================
// components/ui/Loader.tsx
// =============================================
"use client";
import * as React from "react";
import dynamic from "next/dynamic";
import { cn } from "@/app/lib/utils";


export type LoaderKind = "spinner" | "dots" | "bar" | "lottie";
export type LoaderSize = "xs" | "sm" | "md" | "lg";
export type LoaderColor = "primary" | "secondary" | "success" | "warning" | "error" | "current";

export interface LoaderProps extends React.HTMLAttributes<HTMLSpanElement> {
  kind?: LoaderKind;
  size?: LoaderSize;
  color?: LoaderColor;
  speed?: "slow" | "normal" | "fast";
  label?: string; // aria-label
  center?: boolean; // center within parent
  fullScreen?: boolean; // page overlay
  lottieData?: unknown; // JSON data from lottiefiles
  loop?: boolean;
  autoplay?: boolean;
}

const colorMap: Record<LoaderColor, string> = {
  primary: "text-blue-600 dark:text-blue-300",
  secondary: "text-gray-600 dark:text-gray-300",
  success: "text-green-600 dark:text-green-300",
  warning: "text-amber-600 dark:text-amber-300",
  error: "text-red-600 dark:text-red-300",
  current: "text-current",
};

const sizePx: Record<LoaderSize, number> = { xs: 16, sm: 20, md: 24, lg: 32 };
const sizeCls: Record<LoaderSize, string> = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-8 w-8",
};

const Lottie = dynamic(() => import("lottie-react").then(m => m.default), {
  ssr: false,
  // simple fallback rendered where the animation would appear
  loading: () => <span className="inline-flex animate-pulse">•••</span>,
});

function speedToMs(speed: NonNullable<LoaderProps["speed"]>) {
  switch (speed) {
    case "slow":
      return 1400;
    case "fast":
      return 600;
    default:
      return 900;
  }
}

export default function Loader({
  kind = "spinner",
  size = "md",
  color = "primary",
  speed = "normal",
  label = "Loading",
  center = false,
  fullScreen = false,
  lottieData,
  loop = true,
  autoplay = true,
  className,
  ...rest
}: LoaderProps) {
  const ms = speedToMs(speed);

  const core = (
    <span
      role="status"
      aria-label={label}
      className={cn("inline-flex items-center justify-center", colorMap[color], className)}
      {...rest}
    >
      {kind === "spinner" && (
        <svg
          viewBox="0 0 24 24"
          className={cn("animate-spin", sizeCls[size])}
          style={{ animationDuration: `${ms}ms` }}
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
          <path d="M22 12a10 10 0 0 1-10 10" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}

      {kind === "dots" && (
        <span className={cn("inline-flex items-end gap-1")}
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn("rounded-full bg-current", size === "xs" ? "h-1.5 w-1.5" : size === "sm" ? "h-2 w-2" : size === "md" ? "h-2.5 w-2.5" : "h-3 w-3", "animate-bounce")}
              style={{ animationDelay: `${i * (ms / 6)}ms`, animationDuration: `${ms}ms` }}
            />
          ))}
        </span>
      )}

      {kind === "bar" && (
        <span className={cn("relative block w-40 max-w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800", size === "xs" ? "h-1" : size === "sm" ? "h-1.5" : size === "md" ? "h-2" : "h-2.5")}
        >
          <span
            className={cn("block h-full w-1/3 bg-current animate-pulse")}
            style={{ animationDuration: `${ms}ms` }}
          />
        </span>
      )}

{kind === "lottie" && (lottieData ? (
  <Lottie
    animationData={lottieData}
    loop={loop}
    autoplay={autoplay}
    style={{ width: sizePx[size], height: sizePx[size] }}
  />
) : null)}


      <span className="sr-only">{label}</span>
    </span>
  );

  if (fullScreen) {
    return (
      <div className={cn("fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm dark:bg-black/60")}> 
        {core}
      </div>
    );
  }

  if (center) {
    return <div className="flex items-center justify-center p-6">{core}</div>;
  }

  return core;
}

