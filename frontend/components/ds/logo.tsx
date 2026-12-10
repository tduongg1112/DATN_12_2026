import { PRODUCT_NAME } from "@/lib/brand"
import { cn } from "@/lib/utils"

/**
 * Hình logo tạm của Mambotanic (DS2-06): một chiếc lá có gân giữa uốn lượn hình chữ S,
 * gợi mô hình CNN–Mamba (đường sóng của mô hình không gian trạng thái) trên nền thực vật.
 * Vẽ cùng kiểu icon Lucide (nét tròn, không tô) để hợp với bộ icon của app.
 */
export function LogoGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M4.5 19.5C4.5 10.5 10.5 4.5 19.5 4.5C19.5 13.5 13.5 19.5 4.5 19.5Z" />
      <path d="M4.5 19.5C7.5 18 7.25 14.75 10 13.5C12.75 12.25 13 9.25 16 7.75" />
      <path d="M4.5 19.5L2.75 21.25" />
    </svg>
  )
}

/** Ô logo (DS 6.2 bản v3, Figma A1, U10): ô vuông bo 10, cỡ 34 nền `bg-highlight`, hình 18 màu `text-fg-on-accent`. */
export function LogoMark({
  size = 34,
  className,
}: {
  /** 34 trên sidebar và thanh trên mobile; 40 trên khung xác thực. */
  size?: 34 | 40
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-sm bg-highlight text-fg-on-accent",
        size === 34 ? "size-8.5" : "size-10",
        className
      )}
    >
      <LogoGlyph className={size === 34 ? "size-4.5" : "size-6"} />
    </span>
  )
}

/** Logo đầy đủ: ô logo + tên sản phẩm (`type-subsection` ở cỡ 34; `type-section` ở cỡ 40). */
export function Logo({
  size = 34,
  inverse = false,
  className,
}: {
  size?: 34 | 40
  /** Đặt trên nền tối. */
  inverse?: boolean
  className?: string
}) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      <LogoMark size={size} />
      <span
        className={cn(
          "truncate",
          size === 34 ? "type-subsection" : "type-section",
          inverse ? "text-fg-inverse" : "text-fg-strong"
        )}
      >
        {PRODUCT_NAME}
      </span>
    </span>
  )
}
