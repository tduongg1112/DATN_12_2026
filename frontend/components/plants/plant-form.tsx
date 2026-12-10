"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import {
  DateTextField,
  FormError,
  TextareaField,
  TextField,
} from "@/components/ds/field"
import { FilterChipGroup } from "@/components/ds/filter-chip"
import { ImagePicker } from "@/components/ds/image-picker"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field, FieldError, FieldGroup } from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { libraryApi } from "@/lib/api/library"
import { plantsApi } from "@/lib/api/plants"
import { useText } from "@/lib/i18n"
import { useBackNavigation } from "@/lib/navigation-history"
import { plantDetailHref, ROUTES } from "@/lib/navigation"
import { rememberSuggestions } from "@/lib/plants/follow-ups"
import { PLANTS_TEXT, todayInput } from "@/lib/plants/text"
import type { PlantDetail, PlantFormValues } from "@/lib/types/plants"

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

/**
 * Form S2 Thêm cây · S4 Sửa cây (US-02, US-07; BR-02, 03, 10). Thiếu tên gọi hoặc loại cây
 * thì đánh dấu trường thiếu và báo câu C4 6.1. Sau khi lưu sang chi tiết cây.
 *
 * Khuôn Biểu mẫu (DS 8, M8): một card rộng tối đa 720, các trường dọc cách nhau 20, footer
 * căn phải "Huỷ" (Secondary Gray) + "Lưu" (Primary); mobile hai nút L rộng hết, "Lưu" ở trên.
 */
export function PlantForm({ mode }: { mode: Mode }) {
  const T = useText(PLANTS_TEXT)
  const clientErrors = useText(CLIENT_ERRORS)
  const router = useRouter()
  const goBack = useBackNavigation(ROUTES.plants)
  const crops = useApiRequest("crops", (signal) => libraryApi.crops(signal))
  const initial = mode.kind === "edit" ? mode.plant : null
  const [values, setValues] = React.useState<PlantFormValues>(() => ({
    name: initial?.name ?? "",
    cropId:
      initial?.crop.id ?? (mode.kind === "fromDiagnosis" ? mode.cropId : null),
    plantedDate: initial?.plantedDate ?? "",
    note: initial?.note ?? "",
    avatar: null,
  }))
  const [errors, setErrors] = React.useState<
    Partial<Record<FieldName, string>>
  >({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [today] = React.useState(() => todayInput())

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
        rememberSuggestions(link.plant.id, link.suggestions)
        router.replace(plantDetailHref(link.plant.id))
      } else {
        const { plant, suggestions } = await plantsApi.create(values)
        notify(T.ADDED, { tone: "success" })
        rememberSuggestions(plant.id, suggestions)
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

  return (
    <Card className="w-full max-w-(--size-form)">
      <form noValidate onSubmit={submit} className="grid gap-6">
        <FieldGroup>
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
          <Field invalid={Boolean(errors.cropId)}>
            <Label id="plant-crop-label" required>
              {T.CROP}
            </Label>
            {crops.data ? (
              <div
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
                  // v3 (M5b): chip xuống dòng ở mọi bề rộng, như bước "Loại cây" của chẩn đoán.
                  className="flex-wrap overflow-visible py-0"
                />
              </div>
            ) : (
              <div className="flex gap-2" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-10 w-24 rounded-full" />
                ))}
              </div>
            )}
            <FieldError id="plant-crop-help">
              {fieldMessage("cropId")}
            </FieldError>
          </Field>
          <DateTextField
            id="plant-date"
            label={T.PLANTED_DATE}
            value={values.plantedDate}
            max={today}
            error={errors.plantedDate}
            onValueChange={(value) => set("plantedDate", value)}
            className="md:max-w-50"
          />
          <ImagePicker
            label={T.AVATAR}
            value={values.avatar}
            currentUrl={initial?.avatarUrl}
            removeLabel={T.REMOVE_IMAGE}
            onChange={(avatar) => set("avatar", avatar)}
            disabled={saving}
          />
          <TextareaField
            id="plant-note"
            label={T.NOTE}
            value={values.note}
            maxLength={255}
            error={errors.note}
            onChange={(e) => set("note", e.target.value)}
          />
        </FieldGroup>
        <FormError message={formError} />
        {/* v3 (M5b): dưới 768 hai nút chia đôi cùng hàng, "Huỷ" bên trái; từ 768 căn phải. */}
        <div className="grid grid-cols-2 gap-3 md:flex md:justify-end md:gap-2">
          <Button
            type="button"
            variant="secondary-gray"
            onClick={goBack}
            disabled={saving}
          >
            {T.CANCEL}
          </Button>
          <Button type="submit" loading={saving}>
            {T.SAVE}
          </Button>
        </div>
      </form>
    </Card>
  )
}

/** Khung chờ đúng hình card form (S2 từ kết quả chẩn đoán, S4). */
export function PlantFormSkeleton() {
  const T = useText(PLANTS_TEXT)
  return (
    <Card
      role="status"
      aria-live="polite"
      className="w-full max-w-(--size-form) gap-5"
    >
      <span className="sr-only">{T.LOADING}</span>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="grid gap-2" aria-hidden>
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full md:h-8" />
        </div>
      ))}
      <div className="flex justify-end gap-2" aria-hidden>
        <Skeleton className="h-10 w-20 md:h-8" />
        <Skeleton className="h-10 w-20 md:h-8" />
      </div>
    </Card>
  )
}
