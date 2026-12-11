"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronRight, Trash2 } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { IconButton } from "@/components/ds/icon-button"
import { ResultStatus } from "@/components/ds/result-status"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { defineTableColumns, TableCell, TableRow } from "@/components/ui/table"
import {
  DIAGNOSIS_TEXT,
  formatDiagnosisTime,
  formatPercent,
} from "@/lib/diagnosis/text"
import { HISTORY_TEXT } from "@/lib/history/text"
import { pickText, useText } from "@/lib/i18n"
import { historyDetailHref } from "@/lib/navigation"
import type { HistoryItem } from "@/lib/types/history"
import { cn } from "@/lib/utils"

/** Chữ tiêu đề cho lượt không phải `DISEASE` (lấy từ `DIAGNOSIS_TEXT` theo ngôn ngữ). */
interface TitleText {
  HEALTHY_TITLE: string
  UNCERTAIN_TITLE: string
}

/**
 * Tiêu đề một lượt theo dạng kết quả (OQ-43): `UNCERTAIN` không lấy tên bệnh hạng 1 làm
 * tiêu đề, vì chưa phải kết luận (diagnosis BR-17). Component truyền `D = useText(DIAGNOSIS_TEXT)`;
 * không truyền thì lấy theo ngôn ngữ hiện tại lúc gọi (`pickText`).
 */
export function historyTitle(
  item: Pick<HistoryItem, "resultType" | "disease">,
  D: TitleText = pickText(DIAGNOSIS_TEXT)
): string {
  if (item.resultType === "DISEASE" && item.disease) return item.disease.name
  if (item.resultType === "HEALTHY") return D.HEALTHY_TITLE
  return D.UNCERTAIN_TITLE
}

/** Tiêu đề cột v4 (Figma U4): nhãn viết hoa 12 `type-label`, mờ 70%. */
function ColumnLabel({ children }: { children: React.ReactNode }) {
  return <span className="type-label text-fg-subtlest">{children}</span>
}

/**
 * Cột bảng S1 bản v4 (Figma U4), khai báo một lần cho header và ô (DS2-27): "Kết quả" co giãn
 * lấy phần còn lại; tag dạng kết quả và mức độ nguy hại căn giữa (mỗi cột một loại thông tin);
 * thời gian căn trái; độ tin cậy căn phải như U4 (số `type-num`); cột cuối là nút xoá và mũi tên
 * mở chi tiết. Bảng chỉ hiện từ 1280 (dưới mốc này cột "Kết quả" quá hẹp, dùng danh sách thẻ);
 * các cột ngoài "Kết quả" có bề rộng tối thiểu gần đúng nội dung.
 */
function historyColumns(
  T: (typeof HISTORY_TEXT)["vi"],
  confidenceHeader: string
) {
  return defineTableColumns([
    {
      key: "select",
      header: T.SELECT,
      align: "center",
      srOnlyHeader: true,
      className: "w-12 pr-0",
    },
    { key: "result", header: <ColumnLabel>{T.COL_RESULT}</ColumnLabel> },
    {
      key: "resultType",
      header: <ColumnLabel>{T.COL_RESULT_TYPE}</ColumnLabel>,
      align: "center",
      className: "w-[152px]",
    },
    {
      key: "severity",
      header: <ColumnLabel>{T.COL_SEVERITY}</ColumnLabel>,
      align: "center",
      className: "w-[168px]",
    },
    {
      key: "time",
      header: <ColumnLabel>{T.TIME}</ColumnLabel>,
      className: "w-[152px]",
    },
    {
      key: "confidence",
      header: <ColumnLabel>{confidenceHeader}</ColumnLabel>,
      align: "right",
      className: "w-[112px]",
    },
    {
      key: "actions",
      header: T.COL_ACTIONS,
      align: "right",
      srOnlyHeader: true,
      className: "w-px pl-0",
    },
  ])
}

/** Cột bảng S1 theo ngôn ngữ đang dùng (`list` cho hàng tiêu đề, `byKey` cho căn của ô). */
export function useHistoryColumns() {
  const T = useText(HISTORY_TEXT)
  const confidenceHeader = useText(DIAGNOSIS_TEXT).CONFIDENCE
  return React.useMemo(
    () => historyColumns(T, confidenceHeader),
    [T, confidenceHeader]
  )
}

export interface HistoryItemProps {
  item: HistoryItem
  /** Đang ở chế độ chọn nhiều. */
  selecting: boolean
  selected: boolean
  /** Đã chọn đủ 100 mục: khoá ô chọn của mục chưa chọn (TD-27). */
  selectDisabled: boolean
  onToggle: () => void
  onDelete: () => void
}

/**
 * Liên kết nằm ở tiêu đề và phủ cả dòng bằng `::after` (khối cha `relative`): cả dòng bấm
 * được, trình đọc màn hình chỉ đọc tiêu đề. Nút xoá và ô chọn nằm trên lớp này (`z-10`).
 * Vòng focus vẽ trên `::after` để ôm đúng khối của dòng; nơi dùng truyền bo góc của khối
 * (`after:rounded-*`).
 */
const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:ring-focus-brand"

/**
 * Mức độ nguy hại chỉ với lượt `DISEASE`: lượt `UNCERTAIN` vẫn có `disease` trong H1 nhưng chưa
 * phải kết luận (OQ-43, DS2-27). `dash`: ô bảng hiện "—" khi không có.
 */
function Severity({
  item,
  dash = false,
}: {
  item: HistoryItem
  dash?: boolean
}) {
  if (item.resultType === "DISEASE" && item.disease) {
    return <SeverityPill severity={item.disease.severity} />
  }
  return dash ? <span className="text-fg-subtlest">—</span> : null
}

/**
 * Dòng phụ dưới tên: loại cây (tên ngắn, không cắt), rồi tên cây (khi lượt đã gắn cây; cắt một
 * dòng) sau một chấm tròn 3 (v4 không nối chữ bằng "·").
 */
function Meta({ item, className }: { item: HistoryItem; className: string }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2", className)}>
      <span className="shrink-0">{item.crop.name}</span>
      {item.plant && (
        <>
          <span
            aria-hidden
            className="size-0.75 shrink-0 rounded-full bg-current"
          />
          <span className="min-w-0 truncate">{item.plant.name}</span>
        </>
      )}
    </span>
  )
}

function Title({
  item,
  id,
  selecting,
  className,
}: {
  item: HistoryItem
  id: string
  selecting: boolean
  className: string
}) {
  const D = useText(DIAGNOSIS_TEXT)
  const title = historyTitle(item, D)
  return selecting ? (
    <span id={id} className={className}>
      {title}
    </span>
  ) : (
    <Link
      id={id}
      href={historyDetailHref(item.id)}
      className={cn(className, STRETCHED_LINK)}
    >
      {title}
    </Link>
  )
}

function SelectBox({
  selected,
  selectDisabled,
  onToggle,
  labelledBy,
  className,
}: Pick<HistoryItemProps, "selected" | "selectDisabled" | "onToggle"> & {
  labelledBy: string
  className?: string
}) {
  return (
    <Checkbox
      checked={selected}
      disabled={!selected && selectDisabled}
      onCheckedChange={onToggle}
      aria-labelledby={labelledBy}
      className={cn("z-10", className)}
    />
  )
}

function DeleteButton({
  item,
  onDelete,
}: Pick<HistoryItemProps, "item" | "onDelete">) {
  const T = useText(HISTORY_TEXT)
  const D = useText(DIAGNOSIS_TEXT)
  return (
    <IconButton
      label={`${T.DELETE_ONE}: ${historyTitle(item, D)}`}
      className="relative z-10"
      onClick={onDelete}
    >
      <Trash2 aria-hidden />
    </IconButton>
  )
}

/**
 * Một lượt ở bảng S1 (≥ 1280; Bảng 4.6 cột DS; bản v4 Figma U4): dòng cao 80 trong thẻ bảng, kẻ
 * mảnh giữa các dòng; ảnh 56 bo 16, tên `type-title` + dòng phụ meta mờ; tag dạng kết quả và mức
 * độ nguy hại; thời gian 14 mờ; độ tin cậy 18 căn phải; cuối dòng nút xoá và mũi tên
 * `ChevronRight` mờ. Bấm dòng: sang S2, hoặc chọn/bỏ chọn khi đang ở chế độ chọn nhiều.
 */
export function HistoryTableRow({
  item,
  selecting,
  selected,
  selectDisabled,
  onToggle,
  onDelete,
}: HistoryItemProps) {
  const COL = useHistoryColumns().byKey
  const titleId = React.useId()

  return (
    <TableRow
      clickable
      media
      data-state={selected ? "selected" : undefined}
      onClick={selecting ? onToggle : undefined}
      className="relative h-20"
    >
      {selecting && (
        // Bấm ô chọn không lan lên dòng (tránh đổi hai lần).
        <TableCell
          align={COL.select.align}
          className="w-12 pr-0"
          onClick={(e) => e.stopPropagation()}
        >
          <SelectBox
            selected={selected}
            selectDisabled={selectDisabled}
            onToggle={onToggle}
            labelledBy={titleId}
          />
        </TableCell>
      )}
      <TableCell align={COL.result.align} className="w-full max-w-0">
        <div className="flex min-w-0 items-center gap-3">
          <CoverImage
            src={item.thumbnailUrl}
            alt=""
            iconSize={20}
            className="size-14 shrink-0 rounded-md"
          />
          <div className="grid min-w-0 gap-0.5">
            <Title
              item={item}
              id={titleId}
              selecting={selecting}
              className="truncate type-title text-fg"
            />
            <Meta item={item} className="type-body-sm text-fg-subtlest" />
          </div>
        </div>
      </TableCell>
      <TableCell align={COL.resultType.align} className="whitespace-nowrap">
        <ResultStatus resultType={item.resultType} />
      </TableCell>
      <TableCell align={COL.severity.align} className="whitespace-nowrap">
        <Severity item={item} dash />
      </TableCell>
      <TableCell
        align={COL.time.align}
        className="type-body-sm whitespace-nowrap text-fg-subtle type-num"
      >
        {formatDiagnosisTime(item.createdAt)}
      </TableCell>
      <TableCell
        align={COL.confidence.align}
        className="type-subsection whitespace-nowrap type-num"
      >
        {formatPercent(item.probability)}
      </TableCell>
      {!selecting && (
        <TableCell align={COL.actions.align} className="py-0 pl-0">
          <div className="flex items-center justify-end gap-1">
            <DeleteButton item={item} onDelete={onDelete} />
            <ChevronRight aria-hidden className="size-5 text-icon-subtle" />
          </div>
        </TableCell>
      )}
    </TableRow>
  )
}

/**
 * Một lượt ở danh sách thẻ S1 (dưới 1280; bản v4 Figma M4): thẻ sáng (`<Card interactive>`,
 * padding mặc định của thẻ). Hàng trên: ảnh 56 bo 16; bên phải ảnh là tên `type-title` (cắt một
 * dòng) và độ tin cậy cùng dòng, dưới là loại cây (tên cây) bên trái, thời gian bên phải. Hàng
 * dưới rộng hết thẻ: tag (mức độ nguy hại chỉ với `DISEASE`) và nút xoá ở cuối. Cả thẻ bấm
 * được; đang chọn dùng kiểu `selected` của thẻ.
 */
export function HistoryListItem({
  item,
  selecting,
  selected,
  selectDisabled,
  onToggle,
  onDelete,
}: HistoryItemProps) {
  const titleId = React.useId()

  return (
    <li>
      <Card
        interactive
        selected={selected}
        onClick={selecting ? onToggle : undefined}
        className="relative gap-3"
      >
        <div className="flex min-w-0 items-start gap-3">
          {selecting && (
            <span
              className="grid h-14 shrink-0 place-items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <SelectBox
                selected={selected}
                selectDisabled={selectDisabled}
                onToggle={onToggle}
                labelledBy={titleId}
              />
            </span>
          )}
          <CoverImage
            src={item.thumbnailUrl}
            alt=""
            iconSize={24}
            className="size-14 shrink-0 rounded-md"
          />
          <div className="grid min-w-0 flex-1 gap-1">
            <div className="flex min-w-0 items-baseline gap-3">
              <Title
                item={item}
                id={titleId}
                selecting={selecting}
                className="line-clamp-2 min-w-0 flex-1 type-title text-fg after:rounded-xl"
              />
              <span className="shrink-0 type-title text-fg type-num">
                {formatPercent(item.probability)}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-3 type-body-sm text-fg-subtlest">
              <Meta item={item} className="flex-1" />
              <span className="shrink-0 type-num">
                {formatDiagnosisTime(item.createdAt)}
              </span>
            </div>
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap gap-2">
            <ResultStatus resultType={item.resultType} />
            <Severity item={item} />
          </div>
          {!selecting && (
            <span className="-my-2 -mr-2 shrink-0">
              <DeleteButton item={item} onDelete={onDelete} />
            </span>
          )}
        </div>
      </Card>
    </li>
  )
}
