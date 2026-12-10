"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { IconButton } from "@/components/ds/icon-button"
import { Logo } from "@/components/ds/logo"
import { Tag } from "@/components/ds/status-tag"
import { LanguageToggle } from "@/components/layout/language-toggle"
import { UI_TEXT, useText } from "@/lib/i18n"
import { HOME_TEXT } from "@/lib/library/text"
import { cn } from "@/lib/utils"

/** Ảnh ruộng lúa của trang chủ (`home-view.tsx`), dùng lại cho ô ảnh của khuôn Xác thực. */
const AUTH_PHOTO = { src: "/images/home-hero.jpg", width: 1068, height: 1600 }

/**
 * Khuôn Xác thực bản v3 (design_system/screens/auth.md S1, S2; Figma A1, A2, M9, M10).
 * - Hàng trên (nền trang, `data-on="canvas"`): nút đổi ngôn ngữ ở bên phải. Dưới 1024 bên trái
 *   có thêm nút quay lại (nếu có) và `Logo`, vì card form khi đó không còn chỗ cho logo.
 * - Từ 1024: hai card cao bằng nhau, mỗi card 460, cách nhau 16, căn giữa màn: card form (padding
 *   40: nút quay lại, `Logo` 40, tiêu đề, nội dung) và ô ảnh (`AuthPhoto`).
 * - Dưới 1024: một cột rộng tối đa 460; `banner` (màn đăng nhập) đặt dải ảnh cao 168 trên card form.
 */
export function AuthScreen({
  title,
  backHref,
  banner = false,
  children,
}: {
  title: string
  /** Có thì vẽ nút quay lại (S2: về `/login`; app đóng gói không có nút Back, DS 6.5). */
  backHref?: string
  /** Dải ảnh trên card form dưới 1024 (Figma M9). */
  banner?: boolean
  children: React.ReactNode
}) {
  const ui = useText(UI_TEXT)
  const back = backHref ? (
    <IconButton label={ui.BACK} variant="secondary-gray" href={backHref}>
      <ArrowLeft aria-hidden />
    </IconButton>
  ) : null

  return (
    <div className="flex flex-1 flex-col">
      <div data-on="canvas" className="flex min-h-10 items-center gap-3">
        <div className="flex min-w-0 items-center gap-3 lg:hidden">
          {back}
          <Logo />
        </div>
        <LanguageToggle className="ml-auto" />
      </div>
      <div className="flex flex-1 items-start justify-center pt-4 lg:items-center lg:pt-6">
        <div className="grid w-full max-w-115 grid-cols-1 gap-3 lg:max-w-234 lg:grid-cols-2 lg:gap-4">
          {banner && <AuthPhoto variant="banner" className="lg:hidden" />}
          <section className="min-w-0 rounded-xl bg-surface p-5 md:p-8 lg:p-10">
            <div className="mb-6 grid justify-items-start gap-6 max-lg:hidden">
              {back}
              <Logo size={40} />
            </div>
            <h1 className="m-0 mb-5 type-page-title text-fg-strong">{title}</h1>
            {children}
          </section>
          <AuthPhoto variant="panel" className="max-lg:hidden" />
        </div>
      </div>
    </div>
  )
}

/**
 * Ô ảnh của khuôn Xác thực (Figma A1, A2, M9): ảnh ruộng lúa của trang chủ, lớp tối dần từ đáy,
 * tag và câu chính của trang chủ (dùng lại `HOME_TEXT`, không thêm câu mới). Ảnh trang trí nên
 * `alt=""`; câu chính là đoạn văn, không phải tiêu đề (tiêu đề của màn là "Đăng nhập").
 */
function AuthPhoto({
  variant,
  className,
}: {
  variant: "panel" | "banner"
  className?: string
}) {
  const T = useText(HOME_TEXT)
  return (
    <div
      className={cn(
        "relative isolate flex flex-col justify-end gap-3 overflow-hidden rounded-xl bg-surface-inverse",
        variant === "banner" ? "h-42 p-5" : "min-h-140 p-7",
        className
      )}
    >
      {/* Thẻ `img` (fe-coding-rules mục 3: bản tĩnh không dùng loader của next/image). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={AUTH_PHOTO.src}
        width={AUTH_PHOTO.width}
        height={AUTH_PHOTO.height}
        alt=""
        className={cn(
          "absolute inset-0 -z-10 size-full object-cover",
          variant === "banner" && "object-[50%_35%]"
        )}
      />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-surface-inverse/80 via-surface-inverse/25 to-transparent"
      />
      <Tag variant="highlight" className="self-start">
        {T.HERO_TAG}
      </Tag>
      <p
        className={cn(
          "m-0 text-fg-inverse",
          variant === "banner"
            ? "type-section"
            : "max-w-[18ch] type-page-title font-extrabold"
        )}
      >
        {T.HERO_TITLE}
      </p>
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
 * text-fg-subtle`, liên kết `text-fg-brand font-semibold` có gạch chân để không phân biệt chỉ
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
        className="rounded-xs font-semibold text-fg-brand underline underline-offset-4 outline-none transition-colors duration-[var(--dur-fast)] ease-standard hover:text-fg-brand-hover focus-visible:ring-focus-brand"
      >
        {linkLabel}
      </Link>
    </p>
  )
}
