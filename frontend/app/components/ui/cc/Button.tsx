"use client";
import * as React from "react";
import { motion, MotionProps } from "framer-motion";
import { cn } from "@/app/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "solid" | "soft" | "outline" | "ghost" | "link" ;
  color?: "primary" | "secondary" | "success" | "warning" | "error" | "pink";
  size?: "sm" | "md" | "lg";
  radius?: "none" | "sm" | "md" | "lg" | "xl" | "full";
  fullWidth?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  loading?: boolean;
  shadow?: boolean;
  gradient?: boolean;
  glass?: boolean; // ✨ NEW
}

const sizeStyles = {
  sm: { btn: "h-8 px-3 text-sm gap-2", icon: "h-4 w-4" },
  md: { btn: "h-10 px-4 text-sm gap-2.5", icon: "h-5 w-5" },
  lg: { btn: "h-12 px-5 text-base gap-3", icon: "h-5 w-5" },
} as const;

const radiusStyles = {
  none: "rounded-none",
  sm: "rounded-md",
  md: "rounded-lg",
  lg: "rounded-xl",
  xl: "rounded-2xl",
  full: "rounded-full",
} as const;

// Focus ring colors
const ringColors = {
  primary: "focus-visible:ring-pink-400 dark:focus-visible:ring-fuchsia-500",
  secondary: "focus-visible:ring-gray-400 dark:focus-visible:ring-gray-600",
  success: "focus-visible:ring-emerald-400 dark:focus-visible:ring-emerald-500",
  warning: "focus-visible:ring-amber-400 dark:focus-visible:ring-amber-500",
  error: "focus-visible:ring-rose-400 dark:focus-visible:ring-rose-500",
  pink: "focus-visible:ring-pink-400 dark:focus-visible:ring-fuchsia-500",
} as const;

// Gradient color sets
const gradientStyles = {
  primary: "bg-gradient-to-r from-pink-400 via-fuchsia-500 to-purple-600 text-white",
  success: "bg-gradient-to-r from-green-400 via-emerald-500 to-teal-500 text-white",
  warning: "bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white",
  error: "bg-gradient-to-r from-rose-500 via-pink-600 to-red-600 text-white",
  secondary: "bg-gradient-to-r from-gray-600 via-gray-700 to-gray-900 text-white",
  pink: "bg-gradient-to-r from-pink-400 via-pink-500 to-pink-600 text-white",
} as const;

const solid = {
  primary: "bg-pink-600 text-white hover:bg-pink-700",
  secondary: "bg-gray-800 text-white hover:bg-gray-900",
  success: "bg-green-600 text-white hover:bg-green-700",
  warning: "bg-amber-600 text-white hover:bg-amber-700",
  error: "bg-red-600 text-white hover:bg-red-700",
  pink: "bg-pink-500 text-white hover:bg-pink-600",
} as const;

const outline = {
  primary: "border border-pink-500 text-pink-500 hover:bg-pink-50 dark:hover:bg-pink-900/20",
  secondary: "border border-gray-500 text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800/50",
  pink: "border border-pink-400 text-pink-500 hover:bg-pink-50 dark:hover:bg-pink-900/20",
} as const;

function pickVariant(
  variant: ButtonProps["variant"],
  color: ButtonProps["color"],
  gradient?: boolean
) {
  if (gradient && variant === "solid") return gradientStyles[color ?? "primary"] ?? "";
  if (variant === "solid") return solid[color ?? "primary"] ?? "";
  if (variant === "outline") {
    // Only allow supported outline colors
    const outlineColors = ["primary", "secondary", "pink"] as const;
    const safeColor = outlineColors.includes(color as any) ? color : "primary";
    return outline[safeColor as keyof typeof outline] ?? "";
  }
  // Add more variants as needed, fallback to empty string
  return "";
}

const Spinner = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={cn("animate-spin", className)}
    aria-hidden="true"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
      fill="none"
      opacity="0.25"
    />
    <path
      d="M22 12a10 10 0 0 1-10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "solid",
      color = "primary",
      size = "md",
      radius = "xl",
      fullWidth = false,
      iconLeft,
      iconRight,
      loading = false,
      disabled,
      shadow = true,
      gradient = false,
      glass = false,
      type = "button",
      children,
      ...props
    },
    ref
  ) => {
    const sz = sizeStyles[size];
    const rd = radiusStyles[radius];
    const base = cn(
      "relative inline-flex items-center justify-center select-none font-medium overflow-hidden whitespace-nowrap transition-all duration-300 ease-out",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
      shadow && "shadow-md hover:shadow-lg",
      fullWidth ? "w-full" : "w-auto",
      sz.btn,
      rd,
      pickVariant(variant, color, gradient),
      ringColors[color],
      glass &&
        "backdrop-blur-md bg-white/10 dark:bg-white/5 border border-white/20 hover:bg-white/20 dark:hover:bg-white/10",
      className
    );

    const iconCls = sz.icon;

    const showLeft = loading ? (
      <Spinner className={cn(iconCls)} />
    ) : (
      iconLeft && (
        <motion.span
          layout
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "tween", duration: 0.25 }}
          className="shrink-0 flex items-center justify-center mr-2"
        >
          {iconLeft}
        </motion.span>
      )
    );

    const showRight =
      iconRight && (
        <motion.span
          layout
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "tween", duration: 0.25 }}
          className="shrink-0 flex items-center justify-center ml-2"
        >
          {iconRight}
        </motion.span>
      );

    return (
      <motion.button
        ref={ref as any}
        type={type}
        disabled={disabled || loading}
        whileHover={{
          scale: 1.05,
          transition: { type: "spring", stiffness: 400, damping: 20 },
        }}
        whileTap={{ scale: 0.97 }}
        className={base}
        {...(props as any)}
      >
        {showLeft}
        <motion.span
          className="relative z-10"
          initial={{ opacity: 0.8 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          whileHover={{
            letterSpacing: "0.5px",
            transition: { type: "tween", duration: 0.25 },
          }}
        >
          {children}
        </motion.span>
        {showRight}
        {/* Animated glow background */}
        <motion.div
          className="absolute inset-0 -z-10 bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-fuchsia-500/20 blur-lg opacity-0"
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        />
      </motion.button>
    );
  }
);

Button.displayName = "Button";
export default Button;
