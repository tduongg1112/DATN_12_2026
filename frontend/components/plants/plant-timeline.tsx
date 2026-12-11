"use client"

import Link from "next/link"
import {
  Activity,
  ChevronRight,
  NotebookPen,
  type LucideIcon,
} from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { ResultStatus } from "@/components/ds/result-status"
import { formatPercent } from "@/lib/diagnosis/text"
import { useText } from "@/lib/i18n"
import { historyDetailHref } from "@/lib/navigation"
import {
  formatDate,
  MANUAL_STATUS_LABEL,
  PLANTS_TEXT,
  todayInput,
} from "@/lib/plants/text"
import type { PlantDetail, PlantLogView } from "@/lib/types/plants"
import { cn } from "@/lib/utils"

import { historyTitle } from "../history/history-row"
import { ItemActions } from "./item-actions"

type Entry =
  | {
      kind: "diagnosis"
      day: string
      at: string
      item: PlantDetail["diagnoses"][number]
    }
  | { kind: "log"; day: string; at: string; item: PlantDetail["logs"][number] }

/**
 * Dòng thời gian của cây (BR-05; design_system/screens/my_plants.md S3; v4 Figma U6, M6): gộp lượt
 * chẩn đoán và nhật ký, nhóm theo ngày, mới nhất trên. Ngày của ghi chú là "ngày thực hiện"; của
 * lượt chẩn đoán, cập nhật tình trạng là ngày tạo theo giờ máy.
 * Mỗi ngày: dòng ngày `type-body-sm`, rồi các mục chia nhau bằng đường mảnh; từ 768 các mục của
 * một ngày nằm trong một khối trắng mờ bo 20 (U6), dưới 768 nằm thẳng trên thẻ (M6).
 * Ghi chú chăm sóc có nút "⋯" Sửa / Xoá (BR-09a, OQ-117); dòng cập nhật tình trạng và lượt chẩn
 * đoán thì không.
 */
export function PlantTimeline({
  plant,
  onEditNote,
  onDeleteNote,
}: {
  plant: PlantDetail
  onEditNote: (log: PlantLogView) => void
  onDeleteNote: (log: PlantLogView) => void
}) {
  const T = useText(PLANTS_TEXT)
  const entries: Entry[] = [
    ...plant.diagnoses.map((item) => ({
      kind: "diagnosis" as const,
      day: todayInput(new Date(item.createdAt)),
      at: item.createdAt,
      item,
    })),
    ...plant.logs.map((item) => ({
      kind: "log" as const,
      day:
        item.logType === "CARE_NOTE"
          ? item.actionDate
          : todayInput(new Date(item.createdAt)),
      at: item.createdAt,
      item,
    })),
  ].sort((a, b) =>
    a.day === b.day ? b.at.localeCompare(a.at) : b.day.localeCompare(a.day)
  )

  if (entries.length === 0) {
    return <p className="m-0 type-body text-fg-subtle">{T.TIMELINE_EMPTY}</p>
  }

  const days = [...new Set(entries.map((e) => e.day))]
  return (
    <div className="grid gap-5">
      {days.map((day) => (
        <section key={day} className="grid gap-2">
          <h3 className="m-0 type-body-sm text-fg-subtle">{formatDate(day)}</h3>
          <ul className="m-0 grid list-none divide-y divide-line-subtlest p-0 md:rounded-lg md:bg-white/70 md:px-4 md:py-1">
            {entries
              .filter((e) => e.day === day)
              .map((entry) => (
                <li key={`${entry.kind}-${entry.item.id}`} className="py-2">
                  {entry.kind === "diagnosis" ? (
                    <DiagnosisEntry item={entry.item} />
                  ) : (
                    <LogEntry
                      item={entry.item}
                      onEdit={() => onEditNote(entry.item)}
                      onDelete={() => onDeleteNote(entry.item)}
                    />
                  )}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/**
 * Icon 20 trong ô tròn 40 (mục nhật ký, lịch nhắc, thẻ thông báo).
 * - `accent` (mặc định, thẻ thông báo dùng): nền Sprout, icon Moss.
 * - `tint`: nền tint, icon Moss, cho dòng thời gian và lịch nhắc của chi tiết cây (v4 Figma U6, M6).
 */
export function IconTile({
  icon: Icon,
  tone = "accent",
}: {
  icon: LucideIcon
  tone?: "accent" | "tint"
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full",
        tone === "tint"
          ? "bg-brand-subtle text-fg"
          : "bg-accent-bold text-fg-on-accent"
      )}
    >
      <Icon className="size-5" />
    </span>
  )
}

/**
 * Lượt chẩn đoán: ảnh 1:1 48 bo 12, tiêu đề như lịch sử (OQ-43), tag dạng kết quả, độ tin cậy và
 * mũi tên (v4 U6). Cả hàng bấm được (hover `bg-item-hover` bo 12, lề âm để không lệch hàng) sang
 * chi tiết lịch sử.
 */
function DiagnosisEntry({ item }: { item: PlantDetail["diagnoses"][number] }) {
  return (
    <Link
      href={historyDetailHref(item.id)}
      className={cn(
        "-mx-2 flex items-center gap-3 rounded-sm p-2 outline-none",
        "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover focus-visible:ring-focus-brand"
      )}
    >
      <CoverImage
        src={item.thumbnailUrl}
        alt=""
        iconSize={20}
        className="size-12 shrink-0 rounded-sm"
      />
      <span className="grid min-w-0 flex-1 justify-items-start gap-1">
        <span className="line-clamp-2 max-w-full type-title [overflow-wrap:anywhere] text-fg">
          {historyTitle(item)}
        </span>
        <ResultStatus resultType={item.resultType} />
      </span>
      <span className="shrink-0 type-body text-fg type-num">
        {formatPercent(item.probability)}
      </span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-icon-subtle" />
    </Link>
  )
}

/** Ghi chú chăm sóc hoặc cập nhật tình trạng. */
function LogEntry({
  item,
  onEdit,
  onDelete,
}: {
  item: PlantLogView
  onEdit: () => void
  onDelete: () => void
}) {
  const T = useText(PLANTS_TEXT)
  const statusLabel = useText(MANUAL_STATUS_LABEL)
  if (item.logType === "STATUS_CHANGE" && item.statusAfter) {
    return (
      <p className="m-0 flex items-center gap-3 py-2 type-body-lg text-fg">
        <IconTile icon={Activity} tone="tint" />
        {T.STATUS_CHANGED(statusLabel[item.statusAfter])}
      </p>
    )
  }
  return (
    <div className="flex items-start gap-3 py-2">
      <IconTile icon={NotebookPen} tone="tint" />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className="m-0 type-title text-fg">{T.CARE_NOTE}</p>
        <p className="m-0 type-body-sm [overflow-wrap:anywhere] whitespace-pre-line text-fg-subtle">
          {item.content}
        </p>
        {item.imageUrl && (
          // Mở ảnh lớn ở tab mới.
          <a
            href={item.imageUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 justify-self-start rounded-md outline-none focus-visible:ring-focus-brand"
          >
            <CoverImage
              src={item.imageUrl}
              alt={T.CARE_NOTE}
              iconSize={20}
              className="size-16 rounded-md"
            />
          </a>
        )}
      </div>
      <ItemActions label={T.CARE_NOTE} onEdit={onEdit} onDelete={onDelete} />
    </div>
  )
}
