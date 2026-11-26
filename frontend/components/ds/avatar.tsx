import { UserRound } from "lucide-react"

import { cn } from "@/lib/utils"

type AvatarPx = 24 | 32 | 40 | 48 | 84

interface AvatarProps {
  src?: string | null
  /** Họ tên: chưa có ảnh thì hiện chữ cái đầu (DS 7.18). Không có tên thì hiện icon. */
  name?: string | null
  /**
   * Cỡ theo DS 7.18: 24, 32, 40, 48. 84 chỉ cho trang hồ sơ (chờ U2 `auth`).
   * Tên cũ: `md` = 40, `lg` = 84.
   */
  size?: AvatarPx | "md" | "lg"
  className?: string
}

const SIZE_CLASS: Record<AvatarPx, { box: string; text: string; icon: string }> = {
  24: { box: "size-6", text: "type-footnote", icon: "size-4" },
  32: { box: "size-8", text: "type-body", icon: "size-4" },
  40: { box: "size-10", text: "type-body", icon: "size-5" },
  48: { box: "size-12", text: "type-title", icon: "size-6" },
  84: { box: "size-21", text: "type-h3", icon: "size-10" },
}

function initialOf(name: string): string {
  const words = name.trim().split(/\s+/)
  const last = words[words.length - 1] ?? ""
  return last.charAt(0).toLocaleUpperCase("vi")
}

/**
 * Ảnh đại diện tròn (DS 7.18). Chưa có ảnh: chữ cái đầu của tên (tên gọi tiếng Việt nằm cuối)
 * `font-medium`, chữ trắng trên nền tối. Dùng thẻ `img` vì ảnh đến từ URL do API trả, không
 * qua bộ tối ưu ảnh của Next (fe-coding-rules mục 3, TD-02).
 * DS ghi nền gray-600; chưa có token Semantic cho nền này nên dùng `surface-inverse-hover`
 * (gray-700), ghi ở docs/ui_v2_migration.md.
 */
export function Avatar({ src, name, size = 40, className }: AvatarProps) {
  const px: AvatarPx = size === "md" ? 40 : size === "lg" ? 84 : size
  const { box, text, icon } = SIZE_CLASS[px]
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        className={cn("shrink-0 rounded-full bg-skeleton object-cover", box, className)}
      />
    )
  }
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-surface-inverse-hover font-medium text-fg-inverse select-none",
        box,
        text,
        className
      )}
    >
      {name ? initialOf(name) : <UserRound className={icon} />}
    </span>
  )
}
