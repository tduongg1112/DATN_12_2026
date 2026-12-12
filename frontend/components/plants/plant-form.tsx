"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import {
  DateTextField,
  FormError,
  TextareaField,
  TextField,
} from "@/components/ds/field"
import { FilterChipGroup } from "@/components/ds/filter-chip"
import { ImagePicker } from "@/components/ds/image-picker"
import { notify } from "@/components/ds/toast"
import { Button, BUTTON_TOUCH_CLASS } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field, FieldError, FieldGroup } from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { libraryApi } from "@/lib/api/library"
import { plantsApi } from "@/lib/api/plants"
import { UI_TEXT, useText } from "@/lib/i18n"
import { useBackNavigation } from "@/lib/navigation-history"
import { plantDetailHref, ROUTES } from "@/lib/navigation"
import { rememberSuggestions } from "@/lib/plants/follow-ups"
import { PLANTS_TEXT, todayInput } from "@/lib/plants/text"
import type { PlantDetail, PlantFormValues } from "@/lib/types/plants"
import { cn } from "@/lib/utils"

import { MEDIA, useMediaQuery } from "./use-media-query"

type Mode =
  | { kind: "create" }
  | { kind: "edit"; plant: PlantDetail }
  /** Tạo cây từ kết quả chẩn đoán (A2): loại cây điền sẵn theo lượt (C4 UC02 bước 14). */
  | { kind: "fromDiagnosis"; diagnosisId: number; cropId: number }

type FieldName = "name" | "cropId" | "plantedDate" | "note"

/**
 * Câu C4 6.1 ở mọi ngôn ngữ: lỗi "thiếu trường bắt buộc" đã báo trước khi đổi ngôn ngữ vẫn
 * được nhận ra (không hiện lặp dưới ô).
 */
const REQUIRED_MESSAGES: ReadonlySet<string> = new Set(
  Object.values(PLANTS_TEXT).map((text) => text.REQUIRED)
)

/**
 * Chip loại cây: các loại đang hiển thị (L1). Sửa cây mà loại cây của cây đã bị quản trị viên
 * ẩn thì vẫn thêm chip loại cây đó (đang chọn) ở cuối, để người dùng lưu được tên, ảnh, ghi
 * chú mà không phải đổi loại cây (backend chấp nhận giữ nguyên loại cây cũ).
 */
function cropOptions(
  crops: { id: number; name: string }[],
  current: { id: number; name: string } | undefined
): { value: number | null; label: string }[] {
  const options = crops.map((c) => ({ value: c.id, label: c.name }))
  if (current && !crops.some((c) => c.id === current.id)) {
    options.push({ value: current.id, label: current.name })
  }
  return options
}

/** Thẻ form (v4, DS4-09): bo 28, padding 28 từ 768 (mobile thẻ bo 24, padding 20 của `Card`). */
const FORM_CARD_CLASS = "gap-6 md:rounded-2xl md:p-7"

/**
 * Form S2 Thêm cây · S4 Sửa cây (US-02, US-07; BR-02, 03, 10). Thiếu tên gọi hoặc loại cây
 * thì đánh dấu trường thiếu và báo câu C4 6.1. Sau khi lưu sang chi tiết cây.
 *
 * Bố cục v4 (Figma U5b, M5b): các trường dọc cách nhau 20, ô nhập cao 48; cuối form hàng nút căn
 * phải "Huỷ" (viền) rồi "Lưu" (nút Sprout). Mobile hai nút rộng hết, "Lưu" ở trên.
 * - Từ 1280 (U5b): hai thẻ bằng đáy rộng hết vùng nội dung: thẻ trái 2/3 (tên, loại cây, ngày
 *   trồng, ghi chú, hàng nút), thẻ phải 1/3 "Ảnh đại diện".
 * - Dưới 1280 (M5b): một thẻ rộng tối đa 720, "Ảnh đại diện" nằm giữa ngày trồng và ghi chú.
 */
export function PlantForm({ mode }: { mode: Mode }) {
  const T = useText(PLANTS_TEXT)
  const ui = useText(UI_TEXT)
  const clientErrors = useText(CLIENT_ERRORS)
  const router = useRouter()
  const goBack = useBackNavigation(ROUTES.plants)
  const crops = useApiRequest("crops", (signal) => libraryApi.crops(signal))
  const initial = mode.kind === "edit" ? mode.plant : null
  const initialValues = React.useMemo<PlantFormValues>(
    () => ({
      name: initial?.name ?? "",
      cropId:
        initial?.crop.id ??
        (mode.kind === "fromDiagnosis" ? mode.cropId : null),
      plantedDate: initial?.plantedDate ?? "",
      note: initial?.note ?? "",
      avatar: null,
    }),
    [initial, mode]
  )
  const [values, setValues] = React.useState<PlantFormValues>(initialValues)
  const [errors, setErrors] = React.useState<
    Partial<Record<FieldName, string>>
  >({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [confirmLeave, setConfirmLeave] = React.useState(false)
  const [today] = React.useState(() => todayInput())
  const split = useMediaQuery(MEDIA.split)
  const isDirty =
    !saving &&
    (values.name !== initialValues.name ||
      values.cropId !== initialValues.cropId ||
      values.plantedDate !== initialValues.plantedDate ||
      values.note !== initialValues.note ||
      values.avatar !== null)

  React.useEffect(() => {
    if (!isDirty) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty])

  function set<K extends keyof PlantFormValues>(
    key: K,
    value: PlantFormValues[K]
  ) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function validate(): boolean {
    const next: Partial<Record<FieldName, string>> = {}
    if (!values.name.trim()) next.name = T.REQUIRED
    if (values.cropId === null) next.cropId = T.REQUIRED
    if (values.plantedDate && values.plantedDate > today) {
      next.plantedDate = T.PLANTED_FUTURE
    }
    setErrors(next)
    setFormError(next.name || next.cropId ? T.REQUIRED : null)
    if (next.name) {
      document.getElementById("plant-name")?.focus()
    } else if (next.cropId) {
      document
        .querySelector<HTMLButtonElement>(
          '#plant-crop-group [data-slot="filter-chip"]'
        )
        ?.focus()
    } else if (next.plantedDate) {
      document.getElementById("plant-date")?.focus()
    }
    return Object.keys(next).length === 0
  }

  /**
   * Thiếu trường bắt buộc (C4 6.1): chỉ đánh dấu ô (viền đỏ, `aria-invalid`), câu báo lỗi hiện
   * một lần ở `FormError` trên nút "Lưu". Lỗi khác (từ API, ngày trồng) hiện dưới đúng trường.
   */
  const fieldMessage = (name: FieldName) => {
    const message = errors[name]
    return message && REQUIRED_MESSAGES.has(message) ? undefined : message
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    setFormError(null)
    try {
      if (mode.kind === "edit") {
        await plantsApi.update(mode.plant.id, values)
        notify(T.UPDATED, { tone: "success" })
        router.replace(plantDetailHref(mode.plant.id))
      } else if (mode.kind === "fromDiagnosis") {
        const link = await diagnosesApi.createPlantFrom(
          mode.diagnosisId,
          values
        )
        notify(T.SAVED_TO_PLANT, { tone: "success" })
        rememberSuggestions(link.plant.id, {
          suggestions: link.suggestions,
          recheck: link.recheck,
        })
        router.replace(plantDetailHref(link.plant.id))
      } else {
        const { plant, suggestions } = await plantsApi.create(values)
        notify(T.ADDED, { tone: "success" })
        rememberSuggestions(plant.id, { suggestions, recheck: null })
        router.replace(plantDetailHref(plant.id))
      }
    } catch (error) {
      setErrors(fieldErrors(error) as Partial<Record<FieldName, string>>)
      setFormError(
        isApiError(error) ? error.message : clientErrors.INTERNAL_ERROR
      )
      setSaving(false)
    }
  }

  const nameField = (
    <TextField
      id="plant-name"
      label={T.NAME}
      required
      value={values.name}
      maxLength={100}
      autoComplete="off"
      error={fieldMessage("name")}
      aria-invalid={errors.name ? true : undefined}
      onChange={(e) => set("name", e.target.value)}
    />
  )
  const cropField = (
    <Field invalid={Boolean(errors.cropId)}>
      <Label id="plant-crop-label" required>
        {T.CROP}
      </Label>
      {crops.data ? (
        <div
          id="plant-crop-group"
          aria-labelledby="plant-crop-label"
          aria-describedby={
            fieldMessage("cropId") ? "plant-crop-help" : undefined
          }
          className="min-w-0"
        >
          <FilterChipGroup<number | null>
            label={T.CROP}
            options={cropOptions(crops.data, initial?.crop)}
            value={values.cropId}
            onChange={(id) => set("cropId", id)}
            invalid={Boolean(errors.cropId)}
            size="choice"
            // U5b, M5b: chip xuống dòng ở mọi bề rộng, như bước "Loại cây" của chẩn đoán.
            className="flex-wrap overflow-visible py-0"
          />
        </div>
      ) : crops.error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-lg bg-danger-subtlest px-4 py-3"
        >
          <p className="m-0 min-w-0 flex-1 type-body-sm text-fg-danger">
            {crops.error.message}
          </p>
          <Button
            type="button"
            variant="secondary-gray"
            size="sm"
            className={BUTTON_TOUCH_CLASS}
            onClick={crops.reload}
          >
            {ui.RETRY}
          </Button>
        </div>
      ) : (
        <div className="flex gap-2" aria-hidden>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-10 w-24 rounded-full" />
          ))}
        </div>
      )}
      <FieldError id="plant-crop-help">{fieldMessage("cropId")}</FieldError>
    </Field>
  )
  const dateField = (
    <DateTextField
      id="plant-date"
      label={T.PLANTED_DATE}
      value={values.plantedDate}
      max={today}
      error={errors.plantedDate}
      onValueChange={(value) => set("plantedDate", value)}
      className="md:max-w-50"
    />
  )
  const avatarField = (
    <ImagePicker
      label={T.AVATAR}
      value={values.avatar}
      currentUrl={initial?.avatarUrl}
      removeLabel={T.REMOVE_IMAGE}
      onChange={(avatar) => set("avatar", avatar)}
      disabled={saving}
      layout={split ? "stacked" : "inline"}
    />
  )
  const noteField = (
    <TextareaField
      id="plant-note"
      label={T.NOTE}
      value={values.note}
      maxLength={255}
      error={errors.note}
      onChange={(e) => set("note", e.target.value)}
    />
  )
  const footer = (
    <>
      <FormError message={formError} />
      <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
        <Button
          type="button"
          variant="secondary-gray"
          className="max-md:w-full"
          onClick={() => (isDirty ? setConfirmLeave(true) : goBack())}
          disabled={saving}
        >
          {T.CANCEL}
        </Button>
        <Button type="submit" className="max-md:w-full" loading={saving}>
          {T.SAVE}
        </Button>
      </div>
      <ConfirmDialog
        open={confirmLeave}
        onOpenChange={setConfirmLeave}
        title={ui.UNSAVED.TITLE}
        description={ui.UNSAVED.BODY}
        cancelLabel={ui.UNSAVED.STAY}
        confirmLabel={ui.UNSAVED.LEAVE}
        confirmVariant="negative"
        onConfirm={() => {
          setConfirmLeave(false)
          goBack()
        }}
      />
    </>
  )

  if (split) {
    return (
      <form
        noValidate
        onSubmit={submit}
        className="grid w-full grid-cols-3 items-stretch gap-6"
      >
        <Card className={cn(FORM_CARD_CLASS, "col-span-2")}>
          <FieldGroup>
            {nameField}
            {cropField}
            {dateField}
            {noteField}
          </FieldGroup>
          {footer}
        </Card>
        <Card className={FORM_CARD_CLASS}>{avatarField}</Card>
      </form>
    )
  }
  return (
    <Card className={cn(FORM_CARD_CLASS, "w-full max-w-(--size-form)")}>
      <form noValidate onSubmit={submit} className="grid gap-6">
        <FieldGroup>
          {nameField}
          {cropField}
          {dateField}
          {avatarField}
          {noteField}
        </FieldGroup>
        {footer}
      </form>
    </Card>
  )
}

/**
 * Khung chờ đúng hình thẻ form (S2 từ kết quả chẩn đoán, S4): một thẻ 720; từ 1280 thêm thẻ ảnh
 * bên phải như form thật.
 */
export function PlantFormSkeleton() {
  const T = useText(PLANTS_TEXT)
  return (
    <div
      role="status"
      aria-live="polite"
      className="grid w-full grid-cols-1 gap-6 xl:grid-cols-3"
    >
      <span className="sr-only">{T.LOADING}</span>
      <Card
        className={cn(
          FORM_CARD_CLASS,
          "w-full max-w-(--size-form) gap-5 xl:col-span-2 xl:max-w-none"
        )}
        aria-hidden
      >
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="grid gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-12 w-full rounded-full" />
          </div>
        ))}
        <div className="flex justify-end gap-3">
          <Skeleton className="h-12 w-20 rounded-full" />
          <Skeleton className="h-12 w-20 rounded-full" />
        </div>
      </Card>
      <Card className={cn(FORM_CARD_CLASS, "max-xl:hidden")} aria-hidden>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="size-24 rounded-md" />
      </Card>
    </div>
  )
}
