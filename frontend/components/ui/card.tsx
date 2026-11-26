import * as React from "react"
import { cn } from "cn"

/**
 * Card (DS 7.8): nền `surface`, viền `border-line-subtlest`, bo 12, padding 24 (mobile 16),
 * không bóng. Header cách thân 16, footer cách thân 24 (căn phải, không kẻ viền).
 * - `interactive`: cả card là link hoặc nút; hover thêm `shadow-raised` và viền đậm hơn.
 * - `selected`: viền `border-line-selected`, nền `bg-brand-subtlest`.
 */
function Card({
  className,
  interactive = false,
  selected = false,
  ...props
}: React.ComponentProps<"div"> & {
  interactive?: boolean
  selected?: boolean
}) {
  return (
    <div
      data-slot="card"
      data-interactive={interactive || undefined}
      data-selected={selected || undefined}
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-line-subtlest bg-surface p-4 text-fg md:p-6",
        interactive &&
          "cursor-pointer transition-[box-shadow,border-color] duration-[var(--dur-fast)] ease-standard outline-none hover:border-line-subtle hover:shadow-raised focus-visible:ring-focus-brand",
        selected && "border-line-selected bg-brand-subtlest",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex min-w-0 items-start gap-4", className)}
      {...props}
    />
  )
}

/** Tiêu đề card `type-title`. Mặc định là `h2`; đổi bằng `as` khi cấu trúc trang cần. */
function CardTitle({
  className,
  as: Tag = "h2",
  ...props
}: React.ComponentProps<"h2"> & { as?: "h2" | "h3" | "h4" | "p" }) {
  return (
    <Tag
      data-slot="card-title"
      className={cn("m-0 type-title text-fg", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("m-0 type-footnote text-fg-subtlest", className)}
      {...props}
    />
  )
}

/** Nhóm tiêu đề + mô tả bên trái của header. */
function CardHeading({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-heading"
      className={cn("grid min-w-0 flex-1 gap-0.5", className)}
      {...props}
    />
  )
}

/** Một hành động bên phải header (link "Xem tất cả", nút Secondary Gray S…). */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("ml-auto flex shrink-0 items-center", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("grid min-w-0 gap-4", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("mt-2 flex flex-wrap items-center justify-end gap-2", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTitle,
}
