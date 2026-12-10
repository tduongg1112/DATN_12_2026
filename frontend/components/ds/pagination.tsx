"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { IconButton } from "./icon-button"

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
  /** Tên vùng điều hướng, nút trước, nút sau (cho trình đọc màn hình). */
  labels: { nav: string; prev: string; next: string }
  /**
   * Dòng tóm tắt bên trái `type-body text-fg-subtle`, vd "Hiển thị {a}–{b} trên {tổng}" (DS 7.10
   * bản 2.1). Chỉ truyền khi
   * specs hoặc file screens có câu này.
   */
  summary?: string
  className?: string
}

/** Số trang hiển thị: trang đầu, cuối và hai bên trang hiện tại; chỗ trống là `null`. */
export function pageItems(page: number, pages: number): (number | null)[] {
  const wanted = new Set([1, pages, page - 1, page, page + 1])
  const sorted = [...wanted]
    .filter((p) => p >= 1 && p <= pages)
    .sort((a, b) => a - b)
  const items: (number | null)[] = []
  for (const p of sorted) {
    const last = items[items.length - 1]
    if (typeof last === "number" && p - last > 1) items.push(null)
    items.push(p)
  }
  return items
}

/**
 * Phân trang của bảng (DS 7.10): nút Tertiary Gray icon-only M (`ChevronLeft`,
 * `ChevronRight`) và số trang dạng nút Text M (số Geist Mono); trang hiện tại là viên tròn nền
 * tối `bg-chip-selected` chữ trắng (v3, Figma D3, D8, MA2; bản 2.1 nền `bg-item-selected`). Một
 * trang thì không hiện. Danh sách cuộn dài dùng "Xem thêm" (OQ-37).
 */
export function Pagination({
  page,
  pageSize,
  total,
  onChange,
  labels,
  summary,
  className,
}: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages <= 1) return null
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2",
        className
      )}
    >
      {summary ? (
        <p className="m-0 type-body text-fg-subtle">{summary}</p>
      ) : (
        <span />
      )}
      <nav
        aria-label={labels.nav}
        className="flex flex-wrap items-center gap-1"
      >
        <IconButton
          label={labels.prev}
          variant="tertiary-gray"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft aria-hidden />
        </IconButton>
        {pageItems(page, pages).map((p, i) =>
          p === null ? (
            <span
              key={`gap-${i}`}
              className="px-1 type-body text-fg-subtlest"
              aria-hidden
            >
              …
            </span>
          ) : (
            <Button
              key={p}
              variant="text"
              size="icon"
              aria-current={p === page ? "page" : undefined}
              className={cn(
                "min-w-10 type-num md:min-w-8",
                p === page &&
                  "bg-chip-selected font-semibold text-fg-inverse hover:bg-chip-selected-hover hover:text-fg-inverse"
              )}
              onClick={() => onChange(p)}
            >
              {p}
            </Button>
          )
        )}
        <IconButton
          label={labels.next}
          variant="tertiary-gray"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight aria-hidden />
        </IconButton>
      </nav>
    </div>
  )
}
