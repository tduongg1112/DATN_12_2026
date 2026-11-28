import * as React from "react"
import { cn } from "cn"

/**
 * Bảng (DS 7.10): khung viền `border-line-subtlest`, bo 12; header cao 46 nền
 * `surface-sunken`; dòng cao 48 (chỉ chữ) hoặc 52 (có ảnh), viền trên 1px; hover
 * `bg-item-hover`, đang chọn (`data-state="selected"`) `bg-item-selected`.
 * Bảng rộng hơn khung thì cuộn ngang trong khung. Cột số: thêm `text-right tabular-nums`.
 */
function Table({
  className,
  framed = true,
  ...props
}: React.ComponentProps<"table"> & {
  /**
   * Có khung viền bo 12 (mặc định). `false`: bảng nằm sát mép card chứa nó (toolbar và bảng
   * cùng một card, DS 6.6 khuôn Danh sách), không lồng hai lớp viền.
   */
  framed?: boolean
}) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        "relative w-full bg-surface",
        framed && "overflow-hidden rounded-xl border border-line-subtlest"
      )}
    >
      <div className="w-full overflow-x-auto">
        <table
          data-slot="table"
          className={cn("w-full border-collapse type-body text-fg", className)}
          {...props}
        />
      </div>
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-surface-sunken", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t border-line-subtlest bg-surface-subtle", className)}
      {...props}
    />
  )
}

function TableRow({
  className,
  clickable = false,
  ...props
}: React.ComponentProps<"tr"> & {
  /** Dòng bấm được: con trỏ `pointer` (DS 5.4). */
  clickable?: boolean
}) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "h-12 border-t border-line-subtlest transition-colors duration-[var(--dur-fast)] ease-standard [thead_&]:border-t-0",
        "[tbody_&]:hover:bg-item-hover data-[state=selected]:bg-item-selected",
        clickable && "cursor-pointer",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-[46px] px-4 text-left align-middle type-body font-medium whitespace-nowrap text-fg-subtle",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("px-4 py-2 align-middle", className)}
      {...props}
    />
  )
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("sr-only", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
}
