"use client"

import * as React from "react"
import Link from "next/link"
import { Check, Sprout } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { Alert } from "@/components/ds/alert"
import { HealthStatus } from "@/components/ds/health-status"
import { Sheet } from "@/components/ds/sheet"
import { notify } from "@/components/ds/toast"
import { Button, BUTTON_TOUCH_CLASS } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { plantsApi } from "@/lib/api/plants"
import { useText } from "@/lib/i18n"
import { plantDetailHref, plantNewHref } from "@/lib/navigation"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { PLANTS_PAGE_SIZE, PLANTS_TEXT } from "@/lib/plants/text"
import type { DiagnosisResult } from "@/lib/types/diagnosis"
import type { PlantCard, PlantLink } from "@/lib/types/plants"
import { cn } from "@/lib/utils"

import { PlantFollowUps } from "./reminder-sheets"

/**
 * "Lưu vào cây trồng của tôi" trên màn kết quả chẩn đoán và chi tiết lịch sử (diagnosis
 * BR-22, 23; history BR-06; design_system/screens/my_plants.md S5). Lượt đã gắn cây thì hiện dòng
 * "Đã lưu vào hồ sơ cây {tên}" có liên kết. `plantLink` là kết quả gắn ngay lúc chẩn đoán
 * từ hồ sơ cây (D1). Sau khi gắn: hỏi "Cây đã khỏi bệnh?" rồi "Gợi ý lịch nhắc" nếu có.
 */
export function SaveToPlant({
  result,
  plantLink = null,
  label,
  size,
  tone = "default",
  className,
}: {
  result: DiagnosisResult
  plantLink?: PlantLink | null
  /**
   * Chữ nút, mặc định `SAVE_TO_PLANT`; bản rút gọn `SAVE_TO_PLANT_SHORT` khi nút chỉ rộng nửa
   * card (v2.1, P4).
   */
  label?: string
  /** Cỡ nút (DS 4.3); hàng nút của card kết quả dùng `lg`. */
  size?: "md" | "lg"
  /**
   * `inverse`: trong thẻ kết quả nền Moss (v4 DS4-05, Figma U3): nút `inverse` (viền trắng) có icon
   * `Sprout`; đã gắn cây thì vẫn là nút `inverse` dẫn sang hồ sơ cây, icon tích màu success.
   */
  tone?: "default" | "inverse"
  /** Lớp cho nút hoặc dòng "Đã lưu…" (vd `w-full` trong hàng nút của card kết quả). */
  className?: string
}) {
  const T = useText(PLANTS_TEXT)
  const [linked, setLinked] = React.useState<{
    id: number
    name: string
  } | null>(result.plant)
  const [open, setOpen] = React.useState(false)
  /** Lần gắn gần nhất cần hỏi tiếp; `key` để mỗi lần gắn bắt đầu lại từ đầu. */
  const [followUp, setFollowUp] = React.useState<{
    key: number
    link: PlantLink
  } | null>(plantLink ? { key: 0, link: plantLink } : null)

  function handleLinked(link: PlantLink) {
    setLinked({ id: link.plant.id, name: link.plant.name })
    setOpen(false)
    notify(T.SAVED_TO_PLANT, { tone: "success" })
    setFollowUp((prev) => ({ key: (prev?.key ?? 0) + 1, link }))
  }

  /**
   * 409: lượt đã được lưu vào cây ở nơi khác (vd tab khác). Đóng modal, báo lỗi, rồi đọc lại
   * lượt (D2) để hiện dòng "Đã lưu vào hồ sơ cây {tên}" (screens/my_plants.md S5 "Lỗi").
   */
  function handleConflict(message: string) {
    setOpen(false)
    notify(message, { tone: "danger" })
    diagnosesApi.get(result.id).then(
      (fresh) => setLinked(fresh.plant),
      () => undefined
    )
  }

  return (
    <>
      {linked ? (
        // Lượt đã gắn cây: nút Link sang hồ sơ cây, icon tích màu success.
        <Button
          variant={tone === "inverse" ? "inverse" : "link"}
          nativeButton={false}
          render={<Link href={plantDetailHref(linked.id)} />}
          size={size}
          className={cn(
            "min-w-0",
            tone === "inverse" ? "max-w-full" : "justify-start",
            className
          )}
        >
          <Check
            aria-hidden
            className={
              tone === "inverse" ? "text-highlight" : "text-icon-success"
            }
          />
          <span className="truncate">
            {T.SAVED_TO_PLANT_NAMED(linked.name)}
          </span>
        </Button>
      ) : (
        <Button
          variant={tone === "inverse" ? "inverse" : "secondary-brand"}
          size={size}
          onClick={() => setOpen(true)}
          className={className}
        >
          {tone === "inverse" && <Sprout aria-hidden />}
          {label ?? T.SAVE_TO_PLANT}
        </Button>
      )}
      {open && (
        <PickPlantSheet
          result={result}
          onOpenChange={setOpen}
          onLinked={handleLinked}
          onConflict={handleConflict}
        />
      )}
      {followUp && (
        <PlantFollowUps
          key={followUp.key}
          link={followUp.link}
          onDone={() => setFollowUp(null)}
        />
      )}
    </>
  )
}

/**
 * Sheet chọn cây (v4 Figma O5, MS5): 10 cây mỗi lần (OQ-45), cảnh báo khác loại cây (OQ-50). Lỗi
 * khi lưu hoặc tải thêm: toast `danger`, giữ modal; lỗi tải danh sách: câu lỗi kèm "Thử lại"
 * trong modal. Hộp thoại bo 28, hàng nút "Tạo cây mới" (viền) rồi "Lưu" (Sprout); mobile là tấm
 * trượt đáy, "Lưu" ở trên (`Sheet` lo).
 */
function PickPlantSheet({
  result,
  onOpenChange,
  onLinked,
  onConflict,
}: {
  result: DiagnosisResult
  onOpenChange: (open: boolean) => void
  onLinked: (link: PlantLink) => void
  onConflict: (message: string) => void
}) {
  const T = useText(PLANTS_TEXT)
  const diagnosisText = useText(DIAGNOSIS_TEXT)
  const clientErrors = useText(CLIENT_ERRORS)
  const firstPage = useApiRequest("plants|pick", (signal) =>
    plantsApi.list({ page: 1, pageSize: PLANTS_PAGE_SIZE }, signal)
  )
  const [more, setMore] = React.useState<{
    page: number
    items: PlantCard[]
  } | null>(null)
  const [loadingMore, setLoadingMore] = React.useState(false)
  const [selected, setSelected] = React.useState<number | null>(null)
  const [saving, setSaving] = React.useState(false)
  const optionRefs = React.useRef<(HTMLButtonElement | null)[]>([])

  /** Tải danh sách cây lỗi (chưa có dữ liệu): không coi là "chưa có cây nào". */
  const listError = firstPage.data ? null : (firstPage.error ?? null)
  const plants = firstPage.data
    ? [...firstPage.data.items, ...(more?.items ?? [])]
    : null
  const total = firstPage.data?.total ?? 0

  async function loadMore() {
    const page = (more?.page ?? 1) + 1
    setLoadingMore(true)
    try {
      const next = await plantsApi.list({ page, pageSize: PLANTS_PAGE_SIZE })
      const seen = new Set((plants ?? []).map((p) => p.id))
      setMore({
        page,
        items: [
          ...(more?.items ?? []),
          ...next.items.filter((p) => !seen.has(p.id)),
        ],
      })
    } catch (e) {
      notify(isApiError(e) ? e.message : clientErrors.INTERNAL_ERROR, {
        tone: "danger",
      })
    } finally {
      setLoadingMore(false)
    }
  }

  async function save() {
    if (selected === null) return
    setSaving(true)
    try {
      onLinked(await diagnosesApi.attachToPlant(result.id, selected))
    } catch (e) {
      setSaving(false)
      if (isApiError(e) && e.code === "DIAGNOSIS_ALREADY_LINKED") {
        onConflict(e.message)
        return
      }
      notify(isApiError(e) ? e.message : clientErrors.INTERNAL_ERROR, {
        tone: "danger",
      })
    }
  }

  const hasPlants = plants !== null && plants.length > 0
  // Chưa có cây nào thì "Tạo cây mới" là hành động duy nhất, dùng Primary. Tải danh sách lỗi
  // thì chưa biết có cây hay không, giữ Secondary Gray.
  const createLink = (
    <Button
      variant={hasPlants || listError ? "secondary-gray" : "primary"}
      nativeButton={false}
      render={<Link href={plantNewHref(result.id)} />}
    >
      {T.CREATE_PLANT}
    </Button>
  )

  return (
    <Sheet
      open
      onOpenChange={onOpenChange}
      title={T.SAVE_TO_PLANT}
      busy={saving}
      footer={
        hasPlants ? (
          <>
            {createLink}
            <Button
              disabled={selected === null}
              loading={saving}
              onClick={save}
            >
              {T.SAVE}
            </Button>
          </>
        ) : (
          createLink
        )
      }
    >
      {listError ? (
        <Alert
          tone="danger"
          role="alert"
          action={
            <Button
              variant="secondary-gray"
              size="sm"
              className={BUTTON_TOUCH_CLASS}
              onClick={firstPage.reload}
            >
              {diagnosisText.RETRY}
            </Button>
          }
        >
          {listError.message}
        </Alert>
      ) : plants === null ? (
        <div className="grid gap-2" aria-hidden>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-14 rounded-md" />
          ))}
        </div>
      ) : plants.length === 0 ? (
        <p className="m-0 type-body text-fg-subtle">{T.NO_PLANTS}</p>
      ) : (
        <div
          role="radiogroup"
          aria-label={T.SAVE_TO_PLANT}
          className="grid gap-2"
          onKeyDown={(e) => {
            if (
              e.key !== "ArrowDown" &&
              e.key !== "ArrowUp" &&
              e.key !== "ArrowRight" &&
              e.key !== "ArrowLeft"
            ) {
              return
            }
            e.preventDefault()
            const delta =
              e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1
            const currentIndex = plants.findIndex((p) => p.id === selected)
            const nextIndex =
              currentIndex === -1
                ? delta > 0
                  ? 0
                  : plants.length - 1
                : (currentIndex + delta + plants.length) % plants.length
            setSelected(plants[nextIndex].id)
            optionRefs.current[nextIndex]?.focus()
          }}
        >
          {plants.map((plant, idx) => {
            const checked = plant.id === selected
            const mismatch = checked && plant.crop.id !== result.crop.id
            const focusable =
              selected === null ? idx === 0 : checked
            return (
              <div key={plant.id} className="grid gap-2">
                {/* Hàng chọn một bo 16: ảnh 40 bo 12, tên 15 medium, loại cây 14 mờ, tình trạng
                    bên phải; hàng đang chọn viền `border-line-selected`, nền `bg-brand-subtlest`. */}
                <button
                  ref={(el) => {
                    optionRefs.current[idx] = el
                  }}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={focusable ? 0 : -1}
                  onClick={() => setSelected(plant.id)}
                  className={cn(
                    "flex min-h-14 cursor-pointer items-center gap-3 rounded-md border border-line-subtlest bg-surface p-2 text-left outline-none",
                    "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover focus-visible:ring-focus-brand",
                    checked &&
                      "border-line-selected bg-brand-subtlest hover:bg-brand-subtlest"
                  )}
                >
                  <CoverImage
                    src={plant.avatarUrl}
                    alt=""
                    iconSize={20}
                    className="size-10 shrink-0 rounded-sm"
                  />
                  <span className="grid min-w-0 flex-1">
                    <span className="truncate type-body font-medium text-fg">
                      {plant.name}
                    </span>
                    <span className="type-body-sm text-fg-subtlest">
                      {plant.crop.name}
                    </span>
                  </span>
                  <HealthStatus status={plant.healthStatus} />
                </button>
                {mismatch && (
                  <Alert tone="warning" compact>
                    {T.CROP_MISMATCH(plant.crop.name, result.crop.name)}
                  </Alert>
                )}
              </div>
            )
          })}
          {plants.length < total && (
            <Button
              variant="secondary-gray"
              className="justify-self-center"
              loading={loadingMore}
              onClick={loadMore}
            >
              {T.LOAD_MORE}
            </Button>
          )}
        </div>
      )}
    </Sheet>
  )
}
