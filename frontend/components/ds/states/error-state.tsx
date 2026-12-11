"use client"

import { CircleAlert, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

import { UI_TEXT, useText } from "@/lib/i18n"

import { illustrationSrc, USE_ILLUSTRATIONS } from "./illustrations"

interface ErrorStateProps {
  /** Câu tiếng Việt, thường là `ApiError.message` từ backend. */
  message: string
  onRetry?: () => void
  retryLabel?: string
  className?: string
}

/**
 * Lỗi tải (DS 7.14, minh hoạ `error.png` 80 của DS 5.2): giữ khung trang, báo lỗi trong
 * card, nút "Thử lại" Secondary Gray. Dữ liệu cũ (nếu có) do nơi dùng giữ.
 */
export function ErrorState({
  message,
  onRetry,
  retryLabel,
  className,
}: ErrorStateProps) {
  const ui = useText(UI_TEXT)
  return (
    <Card
      role="alert"
      className={cn(
        "items-center gap-0 px-4 py-6 text-center md:py-6",
        className
      )}
    >
      {USE_ILLUSTRATIONS ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={illustrationSrc("error")}
          alt=""
          className="h-auto w-20 select-none"
        />
      ) : (
        <span
          aria-hidden
          className="grid size-18 place-items-center rounded-full bg-danger-subtle text-icon-danger"
        >
          <CircleAlert className="size-7.5" />
        </span>
      )}
      <p className="m-0 mt-4 max-w-90 type-body text-fg">{message}</p>
      {onRetry && (
        <Button variant="secondary-gray" className="mt-4" onClick={onRetry}>
          <RefreshCw aria-hidden />
          {retryLabel ?? ui.RETRY}
        </Button>
      )}
    </Card>
  )
}
