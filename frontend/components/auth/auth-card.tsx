import * as React from "react"
import Link from "next/link"

import { Logo } from "@/components/ds/logo"
import { cn } from "@/lib/utils"

/**
 * Đầu card của khuôn Xác thực (design_system/screens/auth.md S1, S2; DS 8): `Logo` 40 rồi
 * tiêu đề L1 `type-page-title` (DS2-22, sửa DS2-17 bản 2.1). Khối phía trên logo (vd nút quay lại của S2) truyền qua `top`.
 */
export function AuthCardHeader({
  title,
  top,
}: {
  title: string
  top?: React.ReactNode
}) {
  return (
    <div className="mb-6 grid justify-items-start gap-6">
      {top}
      <Logo size={40} />
      <h1 className="m-0 type-page-title text-fg">{title}</h1>
    </div>
  )
}

/**
 * Đường chia có chữ ở giữa (S1 "hoặc"): hai vạch liền 1px `border-line-subtlest` (DS 12:
 * không dùng nét đứt), chữ `type-footnote text-fg-subtlest`.
 */
export function LabeledDivider({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 type-footnote text-fg-subtlest">
      <span aria-hidden className="h-px flex-1 bg-line-subtlest" />
      {children}
      <span aria-hidden className="h-px flex-1 bg-line-subtlest" />
    </div>
  )
}

/**
 * Dòng chuyển màn cuối card ("Chưa có tài khoản? Tạo tài khoản"): câu `type-body
 * text-fg-subtle`, liên kết `text-fg-brand font-medium` có gạch chân để không phân biệt chỉ
 * bằng màu (DS 9.4).
 */
export function AuthSwitchLine({
  prompt,
  linkLabel,
  href,
  className,
}: {
  prompt: string
  linkLabel: string
  href: string
  className?: string
}) {
  return (
    <p className={cn("m-0 text-center type-body text-fg-subtle", className)}>
      {prompt}{" "}
      <Link
        href={href}
        className="rounded-xs font-medium text-fg-brand underline underline-offset-4 outline-none transition-colors duration-[var(--dur-fast)] ease-standard hover:text-fg-brand-hover focus-visible:ring-focus-brand"
      >
        {linkLabel}
      </Link>
    </p>
  )
}
