"use client"

import * as React from "react"
import Link from "next/link"

import { Button, type ButtonProps } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/**
 * Icon button có tooltip (DS 7.1, 7.5): mọi icon button phải có `aria-label` và tooltip.
 * `label` dùng cho cả hai. Có `href` thì là liên kết (Next `Link`).
 */
export function IconButton({
  label,
  href,
  variant = "text",
  size = "icon",
  tooltipSide = "top",
  children,
  ...props
}: Omit<ButtonProps, "aria-label" | "render" | "nativeButton"> & {
  label: string
  href?: string
  tooltipSide?: "top" | "bottom" | "left" | "right"
}) {
  const button = href ? (
    <Button
      variant={variant}
      size={size}
      aria-label={label}
      nativeButton={false}
      render={<Link href={href} />}
      {...props}
    />
  ) : (
    <Button variant={variant} size={size} aria-label={label} {...props} />
  )

  return (
    <Tooltip>
      <TooltipTrigger render={button}>{children}</TooltipTrigger>
      <TooltipContent side={tooltipSide}>{label}</TooltipContent>
    </Tooltip>
  )
}
