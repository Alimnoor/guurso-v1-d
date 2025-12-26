
// =============================================
// components/ui/Link.tsx
// =============================================
"use client";
import * as React from "react";
import NextLink, { LinkProps as NextLinkProps } from "next/link";
import { cn } from "@/app/lib/utils";

export type LinkColor = "primary" | "secondary" | "success" | "warning" | "error" | "muted" | "inherit";
export type LinkSize = "sm" | "md" | "lg";
export type LinkUnderline = "hover" | "always" | "none";
export type LinkVariant = "text" | "soft" | "ghost" | "button";
export type LinkRadius = "none" | "sm" | "md" | "lg" | "xl" | "full";

export interface UiLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "color">,
    Omit<NextLinkProps, "href" | "as" | "children"> {
  href: string | URL;
  color?: LinkColor;
  size?: LinkSize;
  underline?: LinkUnderline;
  variant?: LinkVariant;
  radius?: LinkRadius;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  external?: boolean; // force external behavior
  disabled?: boolean;
}

const sizeCls: Record<LinkSize, { text: string; icon: string; gap: string }> = {
  sm: { text: "text-sm", icon: "h-4 w-4", gap: "gap-1.5" },
  md: { text: "text-sm", icon: "h-5 w-5", gap: "gap-2" },
  lg: { text: "text-base", icon: "h-5 w-5", gap: "gap-2.5" },
};

const colorCls: Record<LinkColor, string> = {
  primary: "text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200",
  secondary: "text-gray-700 hover:text-gray-900 dark:text-gray-200 dark:hover:text-white",
  success: "text-green-600 hover:text-green-700 dark:text-green-300 dark:hover:text-green-200",
  warning: "text-amber-700 hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200",
  error: "text-red-600 hover:text-red-700 dark:text-red-300 dark:hover:text-red-200",
  muted: "text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200",
  inherit: "text-inherit hover:opacity-90",
};

const radiusCls: Record<LinkRadius, string> = {
  none: "rounded-none",
  sm: "rounded-md",
  md: "rounded-lg",
  lg: "rounded-xl",
  xl: "rounded-2xl",
  full: "rounded-full",
};

function variantClasses(variant: LinkVariant, color: LinkColor) {
  if (variant === "text") return colorCls[color];
  if (variant === "soft")
    return cn(
      "bg-gray-100 hover:bg-gray-200 dark:bg-gray-900/40 dark:hover:bg-gray-900/60",
      color === "primary" && "text-blue-700 dark:text-blue-300",
      color === "secondary" && "text-gray-700 dark:text-gray-200",
      color === "success" && "text-green-700 dark:text-green-300",
      color === "warning" && "text-amber-700 dark:text-amber-300",
      color === "error" && "text-red-700 dark:text-red-300",
      color === "muted" && "text-gray-600 dark:text-gray-300"
    );
  if (variant === "ghost")
    return cn(
      "hover:bg-gray-100 dark:hover:bg-gray-900/50",
      colorCls[color]
    );
  // button-like styling while still being an <a>
  return cn(
    "inline-flex items-center justify-center border border-transparent px-3 py-2 font-medium",
    "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400",
    color === "secondary" && "bg-gray-800 hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600",
    color === "success" && "bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-400",
    color === "warning" && "bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-400",
    color === "error" && "bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400",
    color === "muted" && "bg-gray-600 hover:bg-gray-700"
  );
}

export default function Link({
  href,
  color = "primary",
  size = "md",
  underline = "hover",
  variant = "text",
  radius = "md",
  fullWidth = false,
  leftIcon,
  rightIcon,
  external,
  disabled = false,
  className,
  prefetch,
  replace,
  scroll,
  shallow,
  locale,
  ...rest
}: UiLinkProps) {
  const isExternal =
    external ?? (typeof href === "string" && /^(https?:\/\/|mailto:|tel:)/i.test(href));

  const asClass = cn(
    "group inline-flex items-center font-medium align-baseline",
    sizeCls[size].text,
    sizeCls[size].gap,
    variantClasses(variant, color),
    radiusCls[radius],
    underline === "hover" && "hover:underline underline-offset-4",
    underline === "always" && "underline underline-offset-4",
    underline === "none" && "no-underline",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
    fullWidth ? "w-full justify-between" : "w-auto",
    disabled && "opacity-50 pointer-events-none",
    className
  );

  const iconCls = sizeCls[size].icon;

  if (isExternal) {
    return (
      <a
        href={typeof href === "string" ? href : String(href)}
        className={asClass}
        target={rest.target ?? "_blank"}
        rel={rest.rel ?? "noopener noreferrer"}
        aria-disabled={disabled || undefined}
        {...rest}
      >
        {leftIcon && <span className={cn("shrink-0", iconCls)}>{leftIcon}</span>}
        <span>{rest.children}</span>
        {rightIcon && <span className={cn("shrink-0", iconCls)}>{rightIcon}</span>}
      </a>
    );
  }

  return (
    <NextLink
      href={href}
      prefetch={prefetch}
      replace={replace}
      scroll={scroll}
      shallow={shallow}
      locale={locale}
      className={asClass}
      aria-disabled={disabled || undefined}
      {...rest}
    >
      {leftIcon && <span className={cn("shrink-0", iconCls)}>{leftIcon}</span>}
      <span>{rest.children}</span>
      {rightIcon && <span className={cn("shrink-0", iconCls)}>{rightIcon}</span>}
    </NextLink>
  );
}


