"use client";
import React, { useState } from "react";
import { cn } from "@/app/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: "default" | "filled" | "outlined" | "ghost";
  color?: "primary" | "secondary" | "success" | "warning" | "error";
  size?: "sm" | "md" | "lg";
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  glow?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      variant = "default",
      color = "primary",
      size = "md",
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled = false,
      glow = true,
      type = "text",
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    // Base transitions
    const baseStyles = cn(
      "peer transition-all duration-300 ease-in-out outline-none rounded-xl",
      "placeholder:text-gray-400 dark:placeholder:text-gray-500",
      "text-gray-900 dark:text-gray-100 bg-transparent",
      "focus:scale-[1.01] hover:brightness-[1.03] active:scale-[0.99]",
      "flex items-center w-full",
      disabled && "opacity-60 cursor-not-allowed",
      {
        "h-9 px-3 text-sm": size === "sm",
        "h-11 px-4 text-base": size === "md",
        "h-13 px-5 text-lg": size === "lg",
      }
    );

    // Variant styles
    const variantStyles = cn({
      // Default (visible border always)
      "border border-gray-300 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-900":
        variant === "default",

      // Filled (background emphasis)
      "border-transparent bg-gray-100 dark:bg-gray-800 focus:bg-white dark:focus:bg-gray-900 focus:border-blue-500":
        variant === "filled",

      // Outlined (strong border)
      "border border-gray-400 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400":
        variant === "outlined",

      // 🫧 Ghost — invisible until focus
      "border border-transparent bg-transparent hover:bg-gray-100/40 dark:hover:bg-gray-800/40 focus:bg-white focus:border-b dark:focus:bg-gray-900":
        variant === "ghost",

    });

    // Color enhancement (border glow)
    const colorStyles = cn({
      "focus:border-blue-500 focus:ring-blue-200 dark:focus:ring-blue-900":
        color === "primary",
      "focus:border-gray-500 focus:ring-gray-200 dark:focus:ring-gray-900":
        color === "secondary",
      "focus:border-green-500 focus:ring-green-200 dark:focus:ring-green-900":
        color === "success",
      "focus:border-amber-500 focus:ring-amber-200 dark:focus:ring-amber-900":
        color === "warning",
      "focus:border-red-500 focus:ring-red-200 dark:focus:ring-red-900":
        color === "error",
    });

    // Glow (soft light ring on focus)
    const glowEffect =
      glow &&
      "focus:shadow-[0_0_0_3px_rgba(59,130,246,0.15)] dark:focus:shadow-[0_0_0_3px_rgba(96,165,250,0.2)]";

    // Icon spacing
    const iconSpacing = cn({
      "pl-10": leftIcon,
      "pr-10": rightIcon,
    });

    // Ghost animation effect — subtle border fade
    const ghostFocusBorder =
      variant === "ghost" &&
      cn(
        "transition-all duration-300 ease-in-out",
        isFocused
          ? "border border-blue-500/60 dark:border-blue-400/60"
          : "border border-transparent"
      );

    return (
      <div
        className={cn(
          "relative flex items-center",
          fullWidth ? "w-full" : "w-fit"
        )}
      >
        {/* Left Icon */}
        {leftIcon && (
          <div
            className={cn(
              "absolute left-3 flex items-center justify-center text-gray-400 dark:text-gray-500 transition-colors duration-200",
              {
                "h-4 w-4": size === "sm",
                "h-5 w-5": size === "md",
                "h-6 w-6": size === "lg",
              }
            )}
          >
            {leftIcon}
          </div>
        )}

        {/* Input Field */}
        <input
          ref={ref}
          type={type}
          disabled={disabled}
          className={cn(
            baseStyles,
            variantStyles,
            colorStyles,
            iconSpacing,
            glowEffect,
            ghostFocusBorder,
            className
          )}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          {...props}
        />

        {/* Right Icon */}
        {rightIcon && (
          <div
            className={cn(
              "absolute right-3 flex items-center justify-center text-gray-400 dark:text-gray-500 transition-colors duration-200",
              {
                "h-4 w-4": size === "sm",
                "h-5 w-5": size === "md",
                "h-6 w-6": size === "lg",
              }
            )}
          >
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
