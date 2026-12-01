"use client"

import { Skeleton as UiSkeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { UI_TEXT, useText } from "@/lib/i18n"

/**
 * Khung chờ chung cho một trang (DS 7.15): tiêu đề và vài card. Khối chờ đúng hình nội dung
 * dùng `@/components/ui/skeleton`. Không dùng spinner che cả màn.
 */
export function PageSkeleton({ label }: { label?: string }) {
  const ui = useText(UI_TEXT)
  return (
    <div role="status" aria-live="polite" className="grid gap-4 lg:gap-6">
      <span className="sr-only">{label ?? ui.LOADING}</span>
      <UiSkeleton className="h-8 w-1/2 max-w-80" />
      <UiSkeleton className={cn("h-40 rounded-xl")} />
      <UiSkeleton className="h-28 rounded-xl" />
    </div>
  )
}
