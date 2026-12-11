import * as React from "react"
import { cn } from "cn"

/**
 * Bảng (DS 7.10, v4): khung như thẻ (bo 28, viền trắng mảnh, bóng nhẹ); header cao 44 trong suốt,
 * chữ `type-label` (viết hoa 12) `text-fg-subtlest`; dòng cao 56 hoặc 72 (`media`, có ảnh), viền
 * trên 1px `border-line-subtlest`; hover `bg-item-hover`, đang chọn (`data-state="selected"`)
 * `bg-item-selected` (giữ cả khi hover). Bảng rộng hơn khung thì cuộn ngang trong khung.
 * **Căn cột (DS2-27):** mỗi cột khai báo `align` một lần, dùng chung cho `TableHead` và
 * `TableCell` (`defineTableColumns`). Chữ dài, ngày giờ: trái; tag: giữa; %, số: phải kèm
 * `type-num` (số cùng bề rộng); thao tác: phải.
 * **`rows="cards"`** (Figma U4): bảng nằm thẳng trên nền trang, header trong suốt, mỗi dòng
 * là một khối trắng bo 16 cách nhau 8 (`border-separate`); hover `bg-surface-subtle`, đang chọn
 * `bg-item-selected`. Vẫn là `<table>` nên cột thẳng hàng và trình đọc màn hình đọc như bảng.
 */
function Table({
  className,
  framed = true,
  rows = "lines",
  ...props
}: React.ComponentProps<"table"> & {
  /**
   * Có khung bo như card (mặc định). `false`: bảng nằm sát mép card chứa nó (toolbar và bảng
   * cùng một card, DS 6.6 khuôn Danh sách), không lồng hai lớp viền.
   */
  framed?: boolean
  /** `lines`: dòng chia bằng đường kẻ (mặc định). `cards`: mỗi dòng là một khối trắng trên nền trang. */
  rows?: "lines" | "cards"
}) {
  const cards = rows === "cards"
  return (
    <div
      data-slot="table-container"
      data-rows={cards ? "cards" : undefined}
      className={cn(
        "relative w-full",
        !cards && "bg-surface",
        framed &&
          !cards &&
          "overflow-hidden rounded-2xl border border-line-card shadow-card"
      )}
    >
      <div className="w-full overflow-x-auto">
        <table
          data-slot="table"
          className={cn(
            "w-full type-body text-fg",
            cards
              ? "-my-2 border-separate border-spacing-x-0 border-spacing-y-2"
              : "border-collapse",
            className
          )}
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
      className={cn(
        // v4 (DS 7.10): header trong suốt, chữ nhãn viết hoa ở `TableHead`.
        "bg-transparent",
        className
      )}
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

/**
 * Lớp cho dòng của bảng `rows="cards"`: bỏ nền hover và nền đang chọn của dòng (ô tự đổi nền),
 * để góc bo của ô đầu và ô cuối không lộ nền dòng. Truyền vào `className` của `TableRow`.
 */
const CARD_ROW_CLASS =
  "[tbody_&]:hover:bg-transparent data-[state=selected]:bg-transparent [tbody_&]:data-[state=selected]:hover:bg-transparent"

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
        "group/row border-t border-line-subtlest transition-colors duration-[var(--dur-fast)] ease-standard [thead_&]:border-t-0 in-data-[rows=cards]:border-t-0",
        "[tbody_&]:hover:bg-item-hover data-[state=selected]:bg-item-selected [tbody_&]:data-[state=selected]:hover:bg-item-selected",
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

/**
 * Khu quản trị (Figma D1, D3, D8): bảng nằm sát mép card nên ô đầu và ô cuối của hàng lùi
 * vào bằng padding card (24) để cột đầu thẳng với tiêu đề card và hàng công cụ.
 */
const ADMIN_EDGE_CLASS =
  "in-data-[area=admin]:first:ps-(--space-card) in-data-[area=admin]:last:pe-(--space-card)"

function TableHead({
  className,
  align = "left",
  ...props
}: React.ComponentProps<"th"> & { align?: TableAlign }) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-11 px-4 align-middle type-label whitespace-nowrap text-fg-subtlest",
        ADMIN_EDGE_CLASS,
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
      className={cn(
        "px-4 py-2 align-middle",
        // Dòng dạng card: ô mang nền trắng, ô đầu và cuối bo 16 (nền dòng không bo được).
        "in-data-[rows=cards]:bg-surface in-data-[rows=cards]:transition-colors in-data-[rows=cards]:duration-[var(--dur-fast)] in-data-[rows=cards]:ease-standard in-data-[rows=cards]:first:rounded-l-md in-data-[rows=cards]:last:rounded-r-md",
        "in-data-[rows=cards]:group-hover/row:bg-surface-subtle in-data-[rows=cards]:group-data-[state=selected]/row:bg-item-selected",
        ADMIN_EDGE_CLASS,
        ALIGN_CLASS[align],
        className
      )}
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
  CARD_ROW_CLASS,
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
