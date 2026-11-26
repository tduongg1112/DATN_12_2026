import { Skeleton as UiSkeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/**
 * Khối chờ đúng hình nội dung (DS 7.15). Giữ đường dẫn cũ để nơi dùng chạy tiếp; code mới
 * import `@/components/ui/skeleton`. Không dùng spinner che cả màn.
 */
export function Skeleton({ className }: { className?: string }) {
  return <UiSkeleton className={className} />
}

/** Khung chờ chung cho một trang: tiêu đề và vài card. */
export function PageSkeleton({ label = "Đang tải" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="grid gap-4 lg:gap-6">
      <span className="sr-only">{label}</span>
      <UiSkeleton className="h-8 w-1/2 max-w-80" />
      <UiSkeleton className={cn("h-40 rounded-xl")} />
      <UiSkeleton className="h-28 rounded-xl" />
    </div>
  )
}
