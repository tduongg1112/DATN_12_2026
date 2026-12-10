"use client"

import Link from "next/link"
import { Activity, NotebookPen, type LucideIcon } from "lucide-react"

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
 * Dòng thời gian của cây (BR-05; design_system/screens/my_plants.md S3): gộp lượt chẩn đoán và
 * nhật ký, nhóm theo ngày, mới nhất trên. Ngày của ghi chú là "ngày thực hiện"; của lượt
 * chẩn đoán, cập nhật tình trạng là ngày tạo theo giờ máy.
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
    <div className="grid gap-6">
      {days.map((day) => (
        <section key={day} className="grid gap-1">
          <h3 className="m-0 type-body font-semibold text-fg-subtle">
            {formatDate(day)}
          </h3>
          <ul className="m-0 grid list-none divide-y divide-line-subtlest p-0">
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
 * Icon 20 trong ô tròn 40 nền accent olive-400 (mục nhật ký, lịch nhắc, thẻ thông báo). Nền
 * `bg-neutral-subtlest` cũ gần trùng nền trang nên đổi sang màu logo (DS3-14, Dương yêu cầu 10/12).
 */
export function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span
      aria-hidden
      className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-bold text-fg-on-accent"
    >
      <Icon className="size-5" />
    </span>
  )
}

/**
 * Lượt chẩn đoán: ảnh 1:1 56, tiêu đề như lịch sử (OQ-43), tag dạng kết quả, độ tin cậy.
 * Cả hàng bấm được (hover `bg-item-hover` bo 8, lề âm để không lệch hàng) sang chi tiết lịch sử.
 */
function DiagnosisEntry({ item }: { item: PlantDetail["diagnoses"][number] }) {
  return (
    <Link
      href={historyDetailHref(item.id)}
      className={cn(
        "-mx-2 flex items-center gap-3 rounded-md p-2 outline-none",
        "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover focus-visible:ring-focus-brand"
      )}
    >
      <CoverImage
        src={item.thumbnailUrl}
        alt=""
        iconSize={20}
        className="size-14 shrink-0 rounded-md"
      />
      <span className="grid min-w-0 flex-1 justify-items-start gap-1">
        <span className="max-w-full truncate type-subsection text-fg">
          {historyTitle(item)}
        </span>
        <ResultStatus resultType={item.resultType} />
      </span>
      <span className="shrink-0 type-body font-medium text-fg tabular-nums">
        {formatPercent(item.probability)}
      </span>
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
      <p className="m-0 flex items-center gap-3 py-2 type-subsection text-fg">
        <IconTile icon={Activity} />
        {T.STATUS_CHANGED(statusLabel[item.statusAfter])}
      </p>
    )
  }
  return (
    <div className="flex items-start gap-3 py-2">
      <IconTile icon={NotebookPen} />
      <div className="grid min-w-0 flex-1 gap-1">
        <p className="m-0 type-subsection text-fg">{T.CARE_NOTE}</p>
        <p className="m-0 type-body whitespace-pre-line text-fg">
          {item.content}
        </p>
        {item.imageUrl && (
          // Mở ảnh lớn ở tab mới.
          <a
            href={item.imageUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 justify-self-start rounded-md outline-none focus-visible:ring-focus-brand"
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
