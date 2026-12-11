"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { IconButton } from "@/components/ds/icon-button"
import { Logo } from "@/components/ds/logo"
import { Tag } from "@/components/ds/status-tag"
import { LanguageToggle } from "@/components/layout/language-toggle"
import { CANVAS_CONTROL_CLASS } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { UI_TEXT, useText } from "@/lib/i18n"
import { HOME_TEXT } from "@/lib/library/text"
import { cn } from "@/lib/utils"

/** Ảnh ruộng ngô của bản v4 (Figma A1, A2, M9), dùng cho ô ảnh của khuôn Xác thực. */
const AUTH_PHOTO = {
  src: "/images/home-hero-v4.jpg",
  width: 1000,
  height: 1333,
}

/**
 * Khuôn Xác thực bản v4 (design_system/screens/auth.md S1, S2; Figma A1, A2, M9, M10).
 * - Từ 1024: hai cột cách 24 trên lề ngoài 24 (`FormShell`). Cột trái rộng 552, đệm 16: `Logo` 40
 *   ở góc trên, thẻ form rộng 520 (bo 28, padding 40, các phần cách 24) căn giữa theo chiều dọc;
 *   nút quay lại (nếu có) đứng đầu thẻ. Cột phải là ô ảnh (`AuthPhoto`) phủ hết phần còn lại, nút
 *   đổi ngôn ngữ nằm ở góc trên phải của ảnh.
 * - Dưới 1024: hàng trên (nền trang, `data-on="canvas"`) có nút quay lại (nếu có), `Logo` và nút
 *   đổi ngôn ngữ; dưới là thẻ form rộng tối đa 520 (padding 24, từ 768 là 40). `banner` (màn đăng
 *   nhập) đặt dải ảnh cao 200 trên thẻ form (Figma M9).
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
  /** Dải ảnh trên thẻ form dưới 1024 (Figma M9). */
  banner?: boolean
  children: React.ReactNode
}) {
  const ui = useText(UI_TEXT)
  // Trên nền trang là nút trắng mờ có bóng (`CANVAS_CONTROL_CLASS`); trong thẻ form là nút viền.
  const back = (className: string) =>
    backHref ? (
      <IconButton
        label={ui.BACK}
        variant="secondary-gray"
        href={backHref}
        className={className}
      >
        <ArrowLeft aria-hidden />
      </IconButton>
    ) : null

  return (
    <div className="flex flex-1 gap-6">
      <div className="flex min-w-0 flex-1 flex-col lg:w-138 lg:flex-none lg:p-4">
        <div data-on="canvas" className="flex min-h-11 items-center gap-3">
          {back(cn(CANVAS_CONTROL_CLASS, "lg:hidden"))}
          <Logo className="lg:hidden" />
          <Logo size={40} className="max-lg:hidden" />
          <LanguageToggle className="ml-auto max-md:h-11 max-md:px-4 lg:hidden" />
        </div>
        <div className="flex flex-1 items-start justify-center pt-5 md:pt-8 lg:items-center lg:py-6">
          <div className="grid w-full max-w-130 grid-cols-1 gap-5">
            {banner && <AuthPhoto variant="banner" className="lg:hidden" />}
            <Card className="min-w-0 gap-5 rounded-2xl p-6 md:gap-6 md:p-10">
              {back("self-start max-lg:hidden")}
              <h1 className="m-0 type-page-title text-fg-strong">{title}</h1>
              {children}
            </Card>
          </div>
        </div>
      </div>
      <AuthPhoto variant="panel" className="max-lg:hidden">
        <LanguageToggle className="absolute top-6 right-6" />
      </AuthPhoto>
    </div>
  )
}

/**
 * Ô ảnh của khuôn Xác thực (Figma A1, A2, M9): ảnh ruộng ngô bo 28, lớp Moss đậm dần xuống đáy;
 * bảng chữ kính tối (`glass-dark`, bo 24, padding 28) chứa tag Sprout và câu chính của trang chủ
 * (dùng lại `HOME_TEXT`, không thêm câu mới). Dải ảnh trên mobile (`banner`) đặt tag và câu thẳng
 * trên ảnh. Ảnh trang trí nên `alt=""`; câu chính là đoạn văn, không phải tiêu đề (tiêu đề của màn
 * là "Đăng nhập").
 */
function AuthPhoto({
  variant,
  className,
  children,
}: {
  variant: "panel" | "banner"
  className?: string
  /** Phần tử nổi trên ảnh (nút đổi ngôn ngữ ở góc trên phải). */
  children?: React.ReactNode
}) {
  const T = useText(HOME_TEXT)
  const caption = (
    <>
      <Tag variant="highlight" className="self-start">
        {T.HERO_TAG}
      </Tag>
      <p
        className={cn(
          "m-0 text-fg-inverse",
          variant === "banner" ? "type-section" : "type-h1"
        )}
      >
        {T.HERO_TITLE}
      </p>
    </>
  )
  return (
    <div
      className={cn(
        "relative isolate flex flex-col justify-end overflow-hidden rounded-2xl bg-surface-inverse",
        variant === "banner" ? "h-50 gap-2.5 p-5" : "min-w-0 flex-1 p-6",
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
          variant === "banner" && "object-[50%_40%]"
        )}
      />
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 bg-linear-to-t to-transparent",
          variant === "banner"
            ? "from-surface-inverse/85 via-surface-inverse/35"
            : "from-surface-inverse/70 via-surface-inverse/10"
        )}
      />
      {variant === "banner" ? (
        caption
      ) : (
        <div className="grid max-w-132 justify-items-start gap-4 rounded-xl glass-dark p-7">
          {caption}
        </div>
      )}
      {children}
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
 * Dòng chuyển màn cuối thẻ ("Chưa có tài khoản? Tạo tài khoản"): câu `type-body
 * text-fg-subtle`, liên kết `text-fg-brand font-medium` (Leaf) có gạch chân để không phân biệt
 * chỉ bằng màu (DS 9.4).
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
        className="rounded-xs font-medium text-fg-brand underline underline-offset-4 transition-colors duration-[var(--dur-fast)] ease-standard outline-none hover:text-fg-brand-hover focus-visible:ring-focus-brand"
      >
        {linkLabel}
      </Link>
    </p>
  )
}
