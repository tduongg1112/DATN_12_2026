import Link from "next/link"
import {
  AlarmClock,
  Bell,
  BookOpen,
  ChartColumn,
  CircleAlert,
  CircleCheck,
  History,
  ImageOff,
  ImageUp,
  SearchX,
  Sprout,
  WifiOff,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import {
  illustrationSrc,
  USE_ILLUSTRATIONS,
  type Illustration,
} from "./illustrations"

type EmptyAction =
  { label: string; href: string } | { label: string; onClick: () => void }

type EmptySize = "sm" | "md" | "page"

interface EmptyStateProps {
  /** Minh hoạ theo DS 5.2 (đúng file cho từng trường hợp). */
  illustration?: Illustration
  /** Icon dự phòng (DS 5.2) khi không có minh hoạ hoặc DS2-03 không cho dùng. */
  icon?: LucideIcon
  /** Câu chính, lấy từ phần ngoại lệ của UC trong specs. Hiện bằng `type-title`. */
  message: string
  /** Mô tả thêm (tuỳ chọn, chỉ khi specs có). `type-body text-fg-subtle`, rộng tối đa 360. */
  description?: string
  /** Một hành động. Primary M nếu là việc chính của màn. */
  action?: EmptyAction
  /** Lựa chọn thứ hai, Secondary Gray (vd C4 UC04 2.1: "Thêm cây" và "Chẩn đoán ngay", DS2-08). */
  secondaryAction?: EmptyAction
  /**
   * `md` (mặc định): trong card, minh hoạ 120, padding 48. `sm`: khối nhỏ, minh hoạ 80,
   * padding 24. `page`: cả trang (404, lỗi, mất mạng), minh hoạ 160.
   */
  size?: EmptySize
  className?: string
}

/** v4 (DS4-07): mỗi minh hoạ của bản cũ ứng với một icon đặt trong ô tròn tint. */
const ILLUSTRATION_ICON: Record<Illustration, LucideIcon> = {
  "history-empty": History,
  "search-empty": SearchX,
  "plants-empty": Sprout,
  "reminders-empty": AlarmClock,
  "notifications-empty": Bell,
  "library-empty": BookOpen,
  "dashboard-empty": ChartColumn,
  upload: ImageUp,
  done: CircleCheck,
  error: CircleAlert,
  offline: WifiOff,
  "not-found": SearchX,
  "image-missing": ImageOff,
  maintenance: Wrench,
}

const SIZE: Record<EmptySize, { box: string; img: string }> = {
  sm: { box: "p-6", img: "w-20" },
  md: { box: "px-4 py-12", img: "w-30" },
  page: { box: "px-4 py-16", img: "w-40" },
}

function ActionButton({
  action,
  secondary,
}: {
  action: EmptyAction
  secondary?: boolean
}) {
  const variant = secondary ? "secondary-gray" : "primary"
  return "href" in action ? (
    <Button
      variant={variant}
      nativeButton={false}
      render={<Link href={action.href} />}
    >
      {action.label}
    </Button>
  ) : (
    <Button variant={variant} onClick={action.onClick}>
      {action.label}
    </Button>
  )
}

/**
 * Trạng thái rỗng (DS 7.14): căn giữa; minh hoạ (DS 5.2) → cách 16: câu chính `type-title`
 * → cách 4: mô tả → cách 16: hành động. Không có minh hoạ thì dùng phương án dự phòng: icon
 * 24 trong ô tròn 64 nền `bg-neutral-subtlest`. Ảnh luôn `alt=""` vì chữ đã mô tả.
 * Câu chữ lấy từ specs, không tự viết lại.
 */
export function EmptyState({
  illustration,
  icon,
  message,
  description,
  action,
  secondaryAction,
  size = "md",
  className,
}: EmptyStateProps) {
  const showImage = USE_ILLUSTRATIONS && illustration !== undefined
  const Icon =
    icon ?? (illustration ? ILLUSTRATION_ICON[illustration] : undefined)
  const danger = illustration === "error" || illustration === "offline"
  return (
    <div
      className={cn(
        "flex flex-col items-center text-center",
        SIZE[size].box,
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={illustrationSrc(illustration)}
          alt=""
          className={cn("h-auto max-w-full select-none", SIZE[size].img)}
        />
      ) : (
        Icon && (
          <span
            aria-hidden
            className={cn(
              "grid shrink-0 place-items-center rounded-full",
              size === "sm"
                ? "size-14 [&_svg]:size-6"
                : "size-18 [&_svg]:size-7.5",
              danger
                ? "bg-danger-subtle text-icon-danger"
                : "bg-brand-subtle text-icon-brand"
            )}
          >
            <Icon />
          </span>
        )
      )}
      <p className="m-0 mt-4 max-w-90 type-subsection text-fg-strong">
        {message}
      </p>
      {description && (
        <p className="m-0 mt-1.5 max-w-90 type-body text-fg-subtle">
          {description}
        </p>
      )}
      {(action || secondaryAction) && (
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {secondaryAction && (
            <ActionButton action={secondaryAction} secondary />
          )}
          {action && <ActionButton action={action} />}
        </div>
      )}
    </div>
  )
}
