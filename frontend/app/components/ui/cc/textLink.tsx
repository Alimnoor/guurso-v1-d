"use client"

import React from "react"
import { cn } from "@/app/lib/utils"

type TextLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  /** when false, shows visually disabled state and prevents clicks */
  enabled?: boolean
  /** subtle variant: default or strong */
  variant?: "default" | "strong"
}

export default function TextLink({
  enabled = true,
  variant = "default",
  className,
  onClick,
  children,
  href = "#",
  ...props
}: TextLinkProps) {
  const base = cn(
    "inline-block text-sm leading-none select-none transition-colors duration-150",
    variant === "strong" ? "font-semibold" : "font-medium",
    enabled
      ? "text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
      : "text-gray-400 cursor-not-allowed pointer-events-none",
    className
  )

  const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (e) => {
    if (!enabled) {
      e.preventDefault()
      return
    }
    onClick?.(e)
  }

  return (
    <a href={href} onClick={handleClick} className={base} {...props}>
      {children}
    </a>
  )
}

export type { TextLinkProps }
