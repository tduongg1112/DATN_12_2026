"use client"

import * as React from "react"
import Link from "next/link"
import { Trash2 } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { IconButton } from "@/components/ds/icon-button"
import { ResultStatus } from "@/components/ds/result-status"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Checkbox } from "@/components/ui/checkbox"
import { TableCell, TableRow } from "@/components/ui/table"
import {
  DIAGNOSIS_TEXT,
  formatDiagnosisTime,
  formatPercent,
} from "@/lib/diagnosis/text"
import { HISTORY_TEXT as T } from "@/lib/history/text"
import { historyDetailHref } from "@/lib/navigation"
import type { HistoryItem } from "@/lib/types/history"
import { cn } from "@/lib/utils"

/**
 * Tiêu đề một lượt theo dạng kết quả (OQ-43): `UNCERTAIN` không lấy tên bệnh hạng 1 làm
 * tiêu đề, vì chưa phải kết luận (diagnosis BR-17).
 */
export function historyTitle(
  item: Pick<HistoryItem, "resultType" | "disease">
): string {
  if (item.resultType === "DISEASE" && item.disease) return item.disease.name
  if (item.resultType === "HEALTHY") return DIAGNOSIS_TEXT.HEALTHY_TITLE
  return DIAGNOSIS_TEXT.UNCERTAIN_TITLE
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
 */
const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:content-['']"

function Tags({ item }: { item: HistoryItem }) {
  return (
    <>
      <ResultStatus resultType={item.resultType} />
      {item.resultType === "DISEASE" && item.disease && (
        <SeverityPill severity={item.disease.severity} />
      )}
    </>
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
  const title = historyTitle(item)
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

function DeleteButton({ item, onDelete }: Pick<HistoryItemProps, "item" | "onDelete">) {
  return (
    <IconButton
      label={`${T.DELETE_ONE}: ${historyTitle(item)}`}
      className="relative z-10"
      onClick={onDelete}
    >
      <Trash2 aria-hidden />
    </IconButton>
  )
}

/**
 * Một lượt ở bảng S1 (≥ 1024; Bảng 4.6 cột DS; DS 7.10): dòng cao 52, ảnh 40. Bấm dòng: sang
 * S2, hoặc chọn/bỏ chọn khi đang ở chế độ chọn nhiều.
 */
export function HistoryTableRow({
  item,
  selecting,
  selected,
  selectDisabled,
  onToggle,
  onDelete,
}: HistoryItemProps) {
  const titleId = React.useId()
  const meta = [item.crop.name, item.plant?.name].filter(Boolean).join(" · ")

  return (
    <TableRow
      clickable
      data-state={selected ? "selected" : undefined}
      onClick={selecting ? onToggle : undefined}
      className="relative h-13 has-[a:focus-visible]:bg-item-hover has-[a:focus-visible]:shadow-[inset_0_0_0_2px_var(--border-focus)]"
    >
      {selecting && (
        // Bấm ô chọn không lan lên dòng (tránh đổi hai lần).
        <TableCell className="w-12 pr-0" onClick={(e) => e.stopPropagation()}>
          <SelectBox
            selected={selected}
            selectDisabled={selectDisabled}
            onToggle={onToggle}
            labelledBy={titleId}
          />
        </TableCell>
      )}
      <TableCell className="w-full max-w-0">
        <div className="flex min-w-0 items-center gap-3">
          <CoverImage
            src={item.thumbnailUrl}
            alt=""
            iconSize={20}
            className="size-10 shrink-0 rounded-md"
          />
          <div className="grid min-w-0">
            <Title
              item={item}
              id={titleId}
              selecting={selecting}
              className="truncate type-body font-medium text-fg"
            />
            {meta && (
              <span className="truncate type-footnote text-fg-subtlest">
                {meta}
              </span>
            )}
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Tags item={item} />
        </div>
      </TableCell>
      <TableCell className="whitespace-nowrap">
        {formatDiagnosisTime(item.createdAt)}
      </TableCell>
      <TableCell className="text-right type-body font-medium whitespace-nowrap tabular-nums">
        {formatPercent(item.probability)}
      </TableCell>
      {!selecting && (
        <TableCell className="w-14 py-0 pl-0 text-right">
          <DeleteButton item={item} onDelete={onDelete} />
        </TableCell>
      )}
    </TableRow>
  )
}

/**
 * Một lượt ở danh sách thẻ S1 (dưới 1024; DS 7.10 "Danh sách"): ảnh 56, tiêu đề và độ tin
 * cậy cùng dòng, hàng tag, dòng meta. Cả mục bấm được, hover `bg-item-hover` bo 8.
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
  const meta = [
    item.crop.name,
    item.plant?.name,
    formatDiagnosisTime(item.createdAt),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <li
      onClick={selecting ? onToggle : undefined}
      className={cn(
        "relative -mx-2 flex items-start gap-3 rounded-md px-2 py-4",
        "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover",
        "has-[a:focus-visible]:ring-focus-brand",
        selecting && "cursor-pointer",
        selected && "bg-item-selected hover:bg-item-selected-hover"
      )}
    >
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
            className="min-w-0 flex-1 truncate type-title text-fg"
          />
          <span className="shrink-0 type-body font-medium text-fg tabular-nums">
            {formatPercent(item.probability)}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tags item={item} />
        </div>
        <p className="m-0 type-footnote text-fg-subtlest">{meta}</p>
      </div>
      {!selecting && (
        <span className="-mr-2 shrink-0 self-center">
          <DeleteButton item={item} onDelete={onDelete} />
        </span>
      )}
    </li>
  )
}
