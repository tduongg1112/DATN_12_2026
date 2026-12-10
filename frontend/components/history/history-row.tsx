"use client"

import * as React from "react"
import Link from "next/link"
import { Trash2 } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { IconButton } from "@/components/ds/icon-button"
import { ResultStatus } from "@/components/ds/result-status"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Checkbox } from "@/components/ui/checkbox"
import {
  CARD_ROW_CLASS,
  defineTableColumns,
  TableCell,
  TableRow,
} from "@/components/ui/table"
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

/**
 * Cột bảng S1, khai báo một lần cho header và ô (DS 7.10 bản 2.1, DS2-27; hình 05): chữ dài,
 * ngày giờ căn trái; tag, % căn giữa; thao tác căn phải. Bề rộng cố định chỉ áp từ 1280; ở
 * 1024–1279 các cột co theo nội dung, cột "Kết quả" lấy phần còn lại (Dương chốt 30/11, R2b).
 * Tiêu đề cột theo ngôn ngữ đang dùng; căn cột giống nhau ở mọi ngôn ngữ.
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
    { key: "result", header: T.COL_RESULT, align: "left" },
    {
      key: "resultType",
      header: T.COL_RESULT_TYPE,
      align: "center",
      className: "xl:w-[170px]",
    },
    {
      key: "severity",
      header: T.COL_SEVERITY,
      align: "center",
      className: "xl:w-[190px]",
    },
    {
      key: "confidence",
      header: confidenceHeader,
      align: "center",
      className: "xl:w-[120px]",
    },
    { key: "time", header: T.TIME, align: "left", className: "xl:w-[190px]" },
    {
      key: "actions",
      header: T.COL_ACTIONS,
      align: "right",
      srOnlyHeader: true,
      className: "w-16 pl-0",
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
 * Vòng focus vẽ trên `::after` để ôm đúng khối trắng của dòng; nơi dùng truyền bo góc của khối
 * (`after:rounded-*`).
 */
const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:ring-focus-brand"

function Tags({ item }: { item: HistoryItem }) {
  return (
    <>
      <ResultStatus resultType={item.resultType} />
      <Severity item={item} />
    </>
  )
}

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
 * Một lượt ở bảng S1 (≥ 1024; Bảng 4.6 cột DS; DS 7.10, v3 Figma U4): dòng là khối trắng cao 72
 * bo 16 (`Table rows="cards"`), ảnh 48 bo 16, tên `type-title`, meta 14 `text-fg-subtlest`; cột
 * theo `useHistoryColumns`. Bấm dòng: sang S2, hoặc chọn/bỏ chọn khi đang ở chế độ chọn nhiều.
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
  const meta = [item.crop.name, item.plant?.name].filter(Boolean).join(" · ")

  return (
    <TableRow
      clickable
      media
      data-state={selected ? "selected" : undefined}
      onClick={selecting ? onToggle : undefined}
      className={cn("relative", CARD_ROW_CLASS)}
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
            className="size-12 shrink-0 rounded-md"
          />
          <div className="grid min-w-0">
            <Title
              item={item}
              id={titleId}
              selecting={selecting}
              className="truncate type-title text-fg after:rounded-md"
            />
            {meta && (
              <span className="truncate type-body text-fg-subtlest">
                {meta}
              </span>
            )}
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
        align={COL.confidence.align}
        className="type-title font-semibold whitespace-nowrap type-num"
      >
        {formatPercent(item.probability)}
      </TableCell>
      <TableCell align={COL.time.align} className="whitespace-nowrap">
        {formatDiagnosisTime(item.createdAt)}
      </TableCell>
      {!selecting && (
        <TableCell align={COL.actions.align} className="w-16 py-0 pl-0">
          <DeleteButton item={item} onDelete={onDelete} />
        </TableCell>
      )}
    </TableRow>
  )
}

/**
 * Một lượt ở danh sách thẻ S1 (dưới 1024; v3 Figma M4): khối trắng bo 20 trên nền trang, ảnh 56;
 * bên phải ảnh: tiêu đề `type-title` (cắt một dòng) và độ tin cậy cùng dòng; loại cây (· tên cây)
 * bên trái, thời gian bên phải; hàng tag (mức độ nguy hại chỉ với `DISEASE`) và nút xoá ở cuối.
 * Cả mục bấm được; hover `bg-surface-subtle`, đang chọn `bg-item-selected`.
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
  const meta = [item.crop.name, item.plant?.name].filter(Boolean).join(" · ")

  return (
    <li
      onClick={selecting ? onToggle : undefined}
      className={cn(
        "relative flex items-start gap-3 rounded-lg bg-surface p-3 md:p-4",
        "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-surface-subtle",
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
            className="min-w-0 flex-1 truncate type-title text-fg after:rounded-lg"
          />
          <span className="shrink-0 type-title font-semibold text-fg type-num">
            {formatPercent(item.probability)}
          </span>
        </div>
        <div className="flex min-w-0 items-baseline gap-3 type-body text-fg-subtlest">
          <span className="min-w-0 flex-1 truncate">{meta}</span>
          <span className="shrink-0">
            {formatDiagnosisTime(item.createdAt)}
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-2 pt-1">
          <div className="flex min-w-0 flex-1 flex-wrap gap-2">
            <Tags item={item} />
          </div>
          {!selecting && (
            <span className="-my-2 -mr-2 shrink-0">
              <DeleteButton item={item} onDelete={onDelete} />
            </span>
          )}
        </div>
      </div>
    </li>
  )
}
