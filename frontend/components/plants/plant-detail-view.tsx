"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowRight, Camera, Pencil, Plus, Sprout, Trash2 } from "lucide-react"

import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import { CoverImage } from "@/components/ds/cover-image"
import { HealthStatus } from "@/components/ds/health-status"
import { InfoList, InfoRow } from "@/components/ds/info-row"
import { PageHeader } from "@/components/ds/page-header"
import { SeverityPill } from "@/components/ds/severity-pill"
import { Tag } from "@/components/ds/status-tag"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { NumberedList } from "@/components/diagnosis/result-cards"
import { Button, BUTTON_TOUCH_CLASS } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardHeader,
  CardHeading,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { usePageBreadcrumb } from "@/components/layout/page-breadcrumb"
import { useApiRequest } from "@/hooks/use-api-request"
import { useFitsViewport } from "@/hooks/use-fits-viewport"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { plantsApi } from "@/lib/api/plants"
import {
  DIAGNOSIS_TEXT,
  formatDiagnosisTime,
  textLines,
} from "@/lib/diagnosis/text"
import { useDocumentTitle, useText } from "@/lib/i18n"
import {
  diagnosePlantHref,
  diseaseDetailHref,
  parsePositiveId,
  plantEditHref,
  ROUTES,
} from "@/lib/navigation"
import { clearSuggestions, pendingSuggestions } from "@/lib/plants/follow-ups"
import { formatDate, PLANTS_TEXT } from "@/lib/plants/text"
import type {
  PlantDetail,
  PlantLogView,
  ReminderView,
} from "@/lib/types/plants"
import { cn } from "@/lib/utils"

import { ItemActions } from "./item-actions"
import { CareNoteSheet, StatusSheet } from "./plant-sheets"
import { PlantFollowUps, ReminderSheet } from "./reminder-sheets"
import { IconTile, PlantTimeline } from "./plant-timeline"
import { REMINDER_ICONS } from "./reminder-icons"

/** Mục đang sửa hoặc sắp xoá: một lịch nhắc hoặc một ghi chú chăm sóc (OQ-117). */
type ItemTarget =
  | { kind: "reminder"; item: ReminderView }
  | { kind: "note"; item: PlantLogView }

/**
 * S3 Chi tiết cây `/plants/detail?id=` (US-03 → 08; BR-05 → 09, 11). Đọc `useSearchParams`
 * nên trang phải bọc `<Suspense>`. Page header vẽ trong nội dung vì tiêu đề là tên cây.
 */
export function PlantDetailView() {
  const T = useText(PLANTS_TEXT)
  const diagnosisText = useText(DIAGNOSIS_TEXT)
  useDocumentTitle(T.PAGE_TITLE)
  const searchParams = useSearchParams()
  const id = parsePositiveId(searchParams.get("id"))
  const request = useApiRequest(id === null ? null : `plant:${id}`, (signal) =>
    plantsApi.get(id ?? 0, signal)
  )
  /** Bản mới nhất sau khi cập nhật tình trạng (không phải tải lại). */
  const [updated, setUpdated] = React.useState<PlantDetail | null>(null)
  const loaded = request.data?.id === id ? request.data : undefined
  const data = updated && loaded && updated.id === loaded.id ? updated : loaded

  if (
    id === null ||
    request.error?.status === 404 ||
    request.error?.status === 400
  ) {
    return (
      <>
        <PlantDetailHeader />
        <Card>
          <EmptyState
            illustration="not-found"
            icon={Sprout}
            message={diagnosisText.NOT_FOUND}
            secondaryAction={{ label: T.BACK_TO_PLANTS, href: ROUTES.plants }}
          />
        </Card>
      </>
    )
  }
  if (request.error) {
    return (
      <>
        <PlantDetailHeader />
        <ErrorState message={request.error.message} onRetry={request.reload} />
      </>
    )
  }
  if (!data) {
    return (
      <>
        <PlantDetailHeader />
        <PlantDetailSkeleton />
      </>
    )
  }
  return (
    <DetailContent
      key={data.id}
      plant={data}
      onChanged={(next) => setUpdated(next)}
      onReload={() => {
        setUpdated(null)
        request.reload()
      }}
    />
  )
}

function DetailContent({
  plant,
  onChanged,
  onReload,
}: {
  plant: PlantDetail
  onChanged: (plant: PlantDetail) => void
  onReload: () => void
}) {
  const T = useText(PLANTS_TEXT)
  const clientErrors = useText(CLIENT_ERRORS)
  const router = useRouter()
  const [sheet, setSheet] = React.useState<
    | "status"
    | "note"
    | "reminder"
    | "delete"
    | "edit-item"
    | "delete-item"
    | null
  >(null)
  /** Lịch nhắc hoặc ghi chú đang sửa / sắp xoá; giữ lại khi đóng để sheet đóng êm. */
  const [target, setTarget] = React.useState<ItemTarget | null>(null)
  const [removingItem, setRemovingItem] = React.useState(false)
  /** Mỗi lần mở "Đặt lịch nhắc" dựng lại form, để giờ mặc định tính theo lúc mở. */
  const [reminderForm, setReminderForm] = React.useState(0)
  const [deleting, setDeleting] = React.useState(false)
  /** Gợi ý nhắc vừa nhận khi tạo cây (S2): mở "Gợi ý lịch nhắc" một lần. */
  const [suggestions] = React.useState(() => pendingSuggestions(plant.id))
  React.useEffect(() => clearSuggestions(plant.id), [plant.id])

  async function remove() {
    setDeleting(true)
    try {
      await plantsApi.remove(plant.id)
      notify(T.DELETED, { tone: "success" })
      router.replace(ROUTES.plants)
    } catch (e) {
      notify(isApiError(e) ? e.message : clientErrors.INTERNAL_ERROR, {
        tone: "danger",
      })
      setDeleting(false)
      setSheet(null)
    }
  }

  function openItem(next: ItemTarget, action: "edit-item" | "delete-item") {
    setTarget(next)
    setSheet(action)
  }

  /** R4 hoặc P9: xoá hẳn lịch nhắc hoặc ghi chú, rồi tải lại cây. */
  async function removeItem() {
    if (!target) return
    setRemovingItem(true)
    try {
      if (target.kind === "reminder") {
        await plantsApi.removeReminder(plant.id, target.item.id)
        notify(T.REMINDER_DELETED, { tone: "success" })
      } else {
        await plantsApi.removeLog(plant.id, target.item.id)
        notify(T.NOTE_DELETED, { tone: "success" })
      }
      setSheet(null)
      onReload()
    } catch (e) {
      notify(isApiError(e) ? e.message : clientErrors.INTERNAL_ERROR, {
        tone: "danger",
      })
      setSheet(null)
    } finally {
      setRemovingItem(false)
    }
  }

  const info: { term: string; value: string }[] = [
    { term: T.CROP, value: plant.crop.name },
    ...(plant.plantedDate
      ? [{ term: T.PLANTED_DATE, value: formatDate(plant.plantedDate) }]
      : []),
    ...(plant.note ? [{ term: T.NOTE, value: plant.note }] : []),
    ...(plant.lastDiagnosedAt
      ? [
          {
            term: T.LAST_DIAGNOSED_LABEL,
            value: formatDate(plant.lastDiagnosedAt),
          },
        ]
      : []),
  ]
  const disease = plant.currentDisease
  const treatment = textLines(disease?.treatment ?? null)
  const canChangeStatus = plant.allowedStatusChanges.length > 0
  const [asideRef, sticky] = useFitsViewport<HTMLDivElement>()
  usePageBreadcrumb([
    { label: T.PAGE_TITLE, href: ROUTES.plants },
    { label: plant.name },
  ])

  return (
    <>
      <PlantDetailHeader plant={plant} />

      {/* Mobile: chừa chỗ cho nút "Chẩn đoán lại" dính đáy (cao 40 + cách 24, `pb-16` theo thang DS 4.1). */}
      <div className="grid grid-cols-1 gap-4 max-md:pb-16 lg:grid-cols-12 lg:items-start lg:gap-6">
        {/* Card thông tin: cột phải 4 (≥ 1024), đầu trang dưới 1024. Cột phải chỉ dính khi cả
         * card vừa khung nhìn (DS 6.5 bản 2.1). */}
        <div
          ref={asideRef}
          className={cn(
            "min-w-0 lg:col-span-4 lg:col-start-9 lg:row-start-1",
            sticky && "lg:sticky lg:top-6"
          )}
        >
          <Card>
            <div className="grid gap-4 md:max-lg:grid-cols-2 md:max-lg:gap-6">
              <CoverImage
                src={plant.avatarUrl}
                alt={T.PLANT_PHOTO(plant.name)}
                iconSize={48}
                className="aspect-[4/3] rounded-md"
              />
              {/* Dưới 768 tình trạng nằm dưới ảnh (M6) thay vì cạnh tên cây ở page header. */}
              <HealthStatus
                status={plant.healthStatus}
                className="justify-self-start md:hidden"
              />
              {/* Dưới 768 thông tin chia hai cột, không kẻ dòng (M6). */}
              <InfoList className="max-md:-mt-2 max-md:grid-cols-2 max-md:gap-x-4 max-md:divide-y-0">
                {info.map((row) => (
                  <InfoRow
                    key={row.term}
                    label={row.term}
                    stacked
                    className="max-md:content-start"
                  >
                    {row.value}
                  </InfoRow>
                ))}
              </InfoList>
            </div>
            {/* Hàng nút (DS2-24): Primary L rộng hết, hai nút Secondary Gray chia đôi khi card đủ
             * rộng (`@container`, từ 448; hẹp hơn thì xếp dọc để chữ không tràn), đường chia,
             * rồi "Chỉnh sửa" và "Xoá cây" chia đôi. Dưới 768 nút chính dính đáy, không lặp ở đây. */}
            <div className="@container grid gap-2">
              <Button
                size="lg"
                className="w-full max-md:hidden"
                nativeButton={false}
                render={<Link href={diagnosePlantHref(plant.id)} />}
              >
                <Camera aria-hidden />
                {T.DIAGNOSE_AGAIN}
              </Button>
              <div className="grid grid-cols-1 gap-2 @md:grid-cols-2">
                {canChangeStatus && (
                  <Button
                    variant="secondary-gray"
                    size="lg"
                    className="w-full"
                    onClick={() => setSheet("status")}
                  >
                    {T.UPDATE_STATUS}
                  </Button>
                )}
                <Button
                  variant="secondary-gray"
                  size="lg"
                  className={cn("w-full", !canChangeStatus && "@md:col-span-2")}
                  onClick={() => {
                    setReminderForm((n) => n + 1)
                    setSheet("reminder")
                  }}
                >
                  {T.REMIND_ME}
                </Button>
              </div>
              <div className="mt-2 grid grid-cols-1 gap-2 border-t border-line-subtlest pt-4 @3xs:grid-cols-2">
                <Button
                  variant="tertiary-gray"
                  size="lg"
                  className="w-full"
                  nativeButton={false}
                  render={<Link href={plantEditHref(plant.id)} />}
                >
                  <Pencil aria-hidden />
                  {T.EDIT}
                </Button>
                <Button
                  variant="tertiary-negative"
                  size="lg"
                  className="w-full"
                  onClick={() => setSheet("delete")}
                >
                  <Trash2 aria-hidden />
                  {T.DELETE}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid min-w-0 gap-4 lg:col-span-8 lg:col-start-1 lg:row-start-1 lg:gap-6">
          {disease && (
            <Card>
              {/* Dưới 768 (M6): link "Xem chi tiết bệnh" nhỏ (cao 32, chữ 13, không mũi tên; vùng
               * chạm vẫn 44 nhờ lớp `after` của Button) để cùng hàng với tiêu đề. Dưới 640 vẫn
               * không đủ chỗ (bản tiếng Anh ở 360) thì link xuống dòng, không bóp tiêu đề. */}
              <CardHeader className="max-md:items-center max-sm:flex-wrap">
                {/* Tiêu đề không co (không bẻ hai dòng); thiếu chỗ thì link xuống dòng. */}
                <CardHeading className="max-sm:min-w-fit">
                  <CardTitle level="section">{T.CURRENT_DISEASE}</CardTitle>
                </CardHeading>
                {disease.detailAvailable && (
                  <CardAction>
                    <Button
                      variant="link"
                      nativeButton={false}
                      render={<Link href={diseaseDetailHref(disease.id)} />}
                      className="max-md:h-8 max-md:type-footnote max-md:font-medium"
                    >
                      {T.VIEW_DISEASE}
                      <ArrowRight className="size-4 max-md:hidden" aria-hidden />
                    </Button>
                  </CardAction>
                )}
              </CardHeader>
              {/* Tag mức độ nguy hại cùng dòng với tên bệnh (Dương yêu cầu 01/12); tên dài thì tag
               * xuống dòng dưới tên. v3 (U6): tên bệnh là tên kết quả `type-h2 font-semibold` từ 768. */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h3 className="m-0 min-w-0 type-section font-semibold [overflow-wrap:anywhere] text-fg md:type-h2 md:font-semibold">
                  {disease.name}
                </h3>
                <SeverityPill severity={disease.severity} />
              </div>
              {treatment.length > 0 && (
                // Dưới 768 có đường chia trên "Hướng xử lý" (M6); từ 768 các bước là khối chìm (U6).
                <section className="grid gap-3 max-md:border-t max-md:border-line-subtlest max-md:pt-4">
                  <h4 className="m-0 type-body font-medium text-fg-subtle">
                    {T.TREATMENT}
                  </h4>
                  <NumberedList items={treatment} boxed />
                </section>
              )}
            </Card>
          )}
          {plant.reminders.length > 0 && (
            <RemindersCard
              reminders={plant.reminders}
              onEdit={(item) =>
                openItem({ kind: "reminder", item }, "edit-item")
              }
              onDelete={(item) =>
                openItem({ kind: "reminder", item }, "delete-item")
              }
            />
          )}
          <Card>
            <CardHeader className="max-sm:flex-wrap">
              <CardHeading className="max-sm:min-w-fit">
                <CardTitle level="section">{T.TIMELINE}</CardTitle>
              </CardHeading>
              <CardAction>
                <Button
                  variant="tertiary-gray"
                  size="sm"
                  className={BUTTON_TOUCH_CLASS}
                  onClick={() => setSheet("note")}
                >
                  <Plus aria-hidden />
                  {T.ADD_NOTE}
                </Button>
              </CardAction>
            </CardHeader>
            <PlantTimeline
              plant={plant}
              onEditNote={(item) =>
                openItem({ kind: "note", item }, "edit-item")
              }
              onDeleteNote={(item) =>
                openItem({ kind: "note", item }, "delete-item")
              }
            />
          </Card>
        </div>
      </div>

      {/* Dưới 768: "Chẩn đoán lại" dính đáy ngay trên dock, không bị dock che (DS 6.2). */}
      <div className="fixed inset-x-4 bottom-[calc(84px+env(safe-area-inset-bottom,0px))] z-10 md:hidden">
        <Button
          size="lg"
          className="w-full"
          nativeButton={false}
          render={<Link href={diagnosePlantHref(plant.id)} />}
        >
          <Camera aria-hidden />
          {T.DIAGNOSE_AGAIN}
        </Button>
      </div>

      <StatusSheet
        plant={plant}
        open={sheet === "status"}
        onOpenChange={(open) => setSheet(open ? "status" : null)}
        onSaved={onChanged}
      />
      <CareNoteSheet
        plantId={plant.id}
        open={sheet === "note"}
        onOpenChange={(open) => setSheet(open ? "note" : null)}
        onSaved={onReload}
      />
      <ReminderSheet
        key={reminderForm}
        plantId={plant.id}
        open={sheet === "reminder"}
        onOpenChange={(open) => setSheet(open ? "reminder" : null)}
        onSaved={onReload}
      />
      {/* Sửa lịch nhắc hoặc ghi chú (OQ-117): dùng lại hai sheet trên ở chế độ sửa. */}
      {target?.kind === "reminder" && (
        <ReminderSheet
          key={`reminder-${target.item.id}`}
          plantId={plant.id}
          reminder={target.item}
          open={sheet === "edit-item"}
          onOpenChange={(open) => setSheet(open ? "edit-item" : null)}
          onSaved={onReload}
        />
      )}
      {target?.kind === "note" && (
        <CareNoteSheet
          key={`note-${target.item.id}`}
          plantId={plant.id}
          log={target.item}
          open={sheet === "edit-item"}
          onOpenChange={(open) => setSheet(open ? "edit-item" : null)}
          onSaved={onReload}
        />
      )}
      <ConfirmDialog
        open={sheet === "delete-item"}
        onOpenChange={(open) => setSheet(open ? "delete-item" : null)}
        title={
          target?.kind === "reminder"
            ? T.DELETE_REMINDER_TITLE(target.item.title)
            : T.DELETE_NOTE_TITLE
        }
        description={
          <p className="m-0">
            {target?.kind === "reminder"
              ? T.DELETE_REMINDER_BODY
              : T.DELETE_NOTE_BODY}
          </p>
        }
        confirmLabel={T.DELETE_ITEM}
        cancelLabel={T.CANCEL}
        onConfirm={removeItem}
        busy={removingItem}
      />
      {suggestions.length > 0 && (
        <PlantFollowUps
          link={{ plant, suggestRecovered: false, suggestions }}
          onDone={onReload}
        />
      )}
      <ConfirmDialog
        open={sheet === "delete"}
        onOpenChange={(open) => setSheet(open ? "delete" : null)}
        title={T.DELETE_TITLE(plant.name)}
        description={<p className="m-0">{T.DELETE_BODY}</p>}
        confirmLabel={T.DELETE}
        cancelLabel={T.CANCEL}
        onConfirm={remove}
        busy={deleting}
      />
    </>
  )
}

/**
 * Page header của S3: nút quay lại (về trang trước trong app; mở thẳng thì về `/plants`),
 * tiêu đề là tên cây kèm tình trạng (DS 8; dưới 768 tình trạng chuyển vào card thông tin, M6).
 * Không có nút (DS3-07): nút nằm trong card thông tin ở cột phải.
 */
export function PlantDetailHeader({ plant }: { plant?: PlantDetail }) {
  return (
    <PageHeader
      title={
        plant ? (
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            {plant.name}
            <HealthStatus
              status={plant.healthStatus}
              className="max-md:hidden"
            />
          </span>
        ) : undefined
      }
      backHref={ROUTES.plants}
      backBehavior="history"
    />
  )
}

/**
 * Card "Lịch nhắc" (OQ-49): nhắc đang bật, gồm cả lịch nhắc mặc định "Kiểm tra lại" (BR-20).
 * Mỗi hàng là icon trong ô tròn 40, tiêu đề L3, dòng meta "Lần tới" và ghi chú người dùng nhập
 * (OQ-83) nếu có; nhắc lặp có tag "mỗi {n} ngày" (v3, U6, M6). Cuối hàng là nút "⋯" Sửa / Xoá
 * (BR-14a, OQ-117; trước 10/12 card chỉ xem).
 */
function RemindersCard({
  reminders,
  onEdit,
  onDelete,
}: {
  reminders: ReminderView[]
  onEdit: (reminder: ReminderView) => void
  onDelete: (reminder: ReminderView) => void
}) {
  const T = useText(PLANTS_TEXT)
  return (
    <Card>
      <CardTitle level="section">{T.REMINDERS}</CardTitle>
      <ul className="m-0 grid list-none divide-y divide-line-subtlest p-0">
        {reminders.map((r) => (
          <li
            key={r.id}
            className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
          >
            <IconTile icon={REMINDER_ICONS[r.type]} />
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className="type-subsection text-fg">{r.title}</span>
              <span className="type-body text-fg-subtlest">
                {T.NEXT_AT(formatDiagnosisTime(r.nextRemindAt))}
              </span>
              {r.note && (
                <span className="type-body [overflow-wrap:anywhere] whitespace-pre-line text-fg-subtle">
                  {r.note}
                </span>
              )}
            </span>
            {r.repeatDays ? (
              <Tag className="shrink-0 self-start">{T.EVERY(r.repeatDays)}</Tag>
            ) : null}
            <ItemActions
              label={r.title}
              onEdit={() => onEdit(r)}
              onDelete={() => onDelete(r)}
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}

/**
 * Khung chờ đúng hình (DS 7.15): cột trái 2 card, cột phải card ảnh, thông tin và hàng nút.
 */
export function PlantDetailSkeleton() {
  const T = useText(PLANTS_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6"
    >
      <span className="sr-only">{T.LOADING}</span>
      <Card className="lg:col-span-4 lg:col-start-9 lg:row-start-1" aria-hidden>
        <div className="grid gap-4 md:max-lg:grid-cols-2 md:max-lg:gap-6">
          <Skeleton className="aspect-[4/3] rounded-md" />
          <div className="grid content-start gap-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="mt-2 h-4 w-1/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        </div>
        <div className="grid gap-2">
          <Skeleton className="h-10 w-full max-md:hidden" />
          <Skeleton className="h-10 w-full" />
        </div>
      </Card>
      <div
        className="grid gap-4 lg:col-span-8 lg:col-start-1 lg:row-start-1 lg:gap-6"
        aria-hidden
      >
        <Card className="gap-3">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-20" />
        </Card>
        <Card className="gap-3">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-16" />
        </Card>
      </div>
    </div>
  )
}
