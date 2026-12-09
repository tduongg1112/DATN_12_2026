import * as React from "react"
import { cn } from "cn"

/**
 * Bảng (DS 7.10 bản v3): khung như card (bo 28, không viền; khu quản trị bo 20, viền mảnh);
 * header cao 44 nền `surface-sunken`, chữ 13 weight 600 `text-fg-subtle`; dòng cao 56 (khu quản
 * trị 48) hoặc 72 (`media`, ảnh 48), viền trên 1px `border-line-subtlest`; hover `bg-item-hover`, đang chọn
 * (`data-state="selected"`) `bg-item-selected`. Bảng rộng hơn khung thì cuộn ngang trong khung.
 * **Căn cột (DS2-27):** mỗi cột khai báo `align` một lần, dùng chung cho `TableHead` và
 * `TableCell` (`defineTableColumns`). Chữ dài, ngày giờ: trái; tag, %, số đếm: giữa; thao tác:
 * phải. Số dùng `type-num` (Geist Mono, số cùng bề rộng).
 */
function Table({
  className,
  framed = true,
  ...props
}: React.ComponentProps<"table"> & {
  /**
   * Có khung bo như card (mặc định). `false`: bảng nằm sát mép card chứa nó (toolbar và bảng
   * cùng một card, DS 6.6 khuôn Danh sách), không lồng hai lớp viền.
   */
  framed?: boolean
}) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        "relative w-full bg-surface",
        framed && "overflow-hidden rounded-xl border border-line-card shadow-card"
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
  media = false,
  ...props
}: React.ComponentProps<"tr"> & {
  /** Dòng bấm được: con trỏ `pointer` (DS 5.4). */
  clickable?: boolean
  /** Dòng có ảnh 48 (DS 7.10): cao 72 thay cho 56. */
  media?: boolean
}) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        media ? "h-[72px]" : "h-14 in-data-[area=admin]:h-12",
        // Hàng tiêu đề cao 44 theo `TableHead`.
        "[thead_&]:h-11",
        "border-t border-line-subtlest transition-colors duration-[var(--dur-fast)] ease-standard [thead_&]:border-t-0",
        "[tbody_&]:hover:bg-item-hover data-[state=selected]:bg-item-selected",
        clickable && "cursor-pointer",
        className
      )}
      {...props}
    />
  )
}

type TableAlign = "left" | "center" | "right"

const ALIGN_CLASS: Record<TableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
}

function TableHead({
  className,
  align = "left",
  ...props
}: React.ComponentProps<"th"> & { align?: TableAlign }) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-11 px-4 align-middle type-footnote font-semibold whitespace-nowrap text-fg-subtle",
        ALIGN_CLASS[align],
        className
      )}
      {...props}
    />
  )
}

function TableCell({
  className,
  align = "left",
  ...props
}: React.ComponentProps<"td"> & { align?: TableAlign }) {
  return (
    <td
      data-slot="table-cell"
      className={cn("px-4 py-2 align-middle", ALIGN_CLASS[align], className)}
      {...props}
    />
  )
}

/** Một cột của bảng: khai báo một lần, dùng cho cả header và ô (DS 7.10 bản 2.1). */
interface TableColumn<K extends string = string> {
  key: K
  /** Chữ tiêu đề cột. Cột thao tác, cột chọn: tiêu đề vẫn có nhưng chỉ cho trình đọc màn hình. */
  header: React.ReactNode
  align?: TableAlign
  /** Bề rộng cố định (px hoặc chuỗi CSS); bỏ trống thì cột co giãn. */
  width?: number | string
  /** Lớp thêm cho ô tiêu đề, vd bề rộng theo mốc (`xl:w-[190px]`) khi bề rộng cố định chỉ áp từ một mốc. */
  className?: string
  /** Tiêu đề chỉ cho trình đọc màn hình (`sr-only`), vd "Thao tác". */
  srOnlyHeader?: boolean
}

/**
 * Khai báo cột của bảng một lần (DS2-27). Trả về danh sách theo thứ tự và bảng tra theo `key`
 * để ô dùng đúng căn của cột: `<TableCell align={cols.byKey.confidence.align}>`.
 */
function defineTableColumns<K extends string>(list: TableColumn<K>[]) {
  const byKey = Object.fromEntries(list.map((c) => [c.key, c])) as Record<
    K,
    TableColumn<K>
  >
  return { list, byKey }
}

/** Hàng tiêu đề vẽ từ danh sách cột (`defineTableColumns(...).list`). */
function TableColumnHeads<K extends string>({
  columns,
}: {
  columns: TableColumn<K>[]
}) {
  return (
    <TableRow>
      {columns.map((c) => (
        <TableHead
          key={c.key}
          align={c.align}
          className={c.className}
          style={c.width !== undefined ? { width: c.width } : undefined}
        >
          {c.srOnlyHeader ? <span className="sr-only">{c.header}</span> : c.header}
        </TableHead>
      ))}
    </TableRow>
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
  defineTableColumns,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableColumnHeads,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
}
export type { TableAlign, TableColumn }
