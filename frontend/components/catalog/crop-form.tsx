"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { X } from "lucide-react"

import { FormError, TextareaField, TextField } from "@/components/ds/field"
import { ImagePicker } from "@/components/ds/image-picker"
import { notify } from "@/components/ds/toast"
import { Button, BUTTON_TOUCH_CLASS } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FieldDescription, FieldError, FieldGroup } from "@/components/ui/field"
import { Skeleton } from "@/components/ui/skeleton"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { catalogApi } from "@/lib/api/catalog"
import {
  CATALOG_TEXT,
  CROP_CODE_PATTERN,
  LIMITS,
  isRequiredMessage,
  isValidDays,
} from "@/lib/catalog/text"
import { UI_TEXT, useText } from "@/lib/i18n"
import { ROUTES } from "@/lib/navigation"
import type { AdminCrop, CropFormValues } from "@/lib/types/catalog"
import { cn } from "@/lib/utils"

import { ClassCodeField } from "./class-code-field"
import { FORM_CARD_CLASS, FORM_GRID_CLASS } from "./form-parts"

type Errors = Partial<Record<keyof CropFormValues, string>>

/**
 * Thứ tự trường trên form (theo DOM: thẻ chính rồi thẻ phụ, v4 D7) và id ô tương ứng, để cuộn
 * tới trường lỗi đầu tiên.
 */
const FIELD_ORDER = [
  "code",
  "name",
  "description",
  "careGuide",
  "wateringIntervalDays",
  "fertilizingIntervalDays",
  "image",
  "healthyClassCode",
] as const
const FIELD_IDS: Record<(typeof FIELD_ORDER)[number], string> = {
  code: "crop-code",
  name: "crop-name",
  image: "crop-image",
  description: "crop-description",
  careGuide: "crop-careGuide",
  wateringIntervalDays: "crop-watering",
  fertilizingIntervalDays: "crop-fertilizing",
  healthyClassCode: "crop-healthyClassCode",
}

/**
 * S5 Thêm loại cây · Sửa loại cây (US-06, 07; BR-11; OQ-17, OQ-53; v4 Figma D7): từ 1024 hai
 * thẻ 2 : 1 bằng đáy. Thẻ chính: mã, tên, mô tả, hướng dẫn chăm sóc, chu kỳ tưới, bón. Thẻ phụ:
 * ảnh, mã lớp khoẻ mạnh, rồi nhóm nút "Huỷ" + "Lưu" (mỗi nút một nửa) bám đáy thẻ. Dưới 1024
 * hai thẻ xếp dọc; dưới 768 nút "Lưu" ở trên, rộng hết. Lưu xong về S4.
 */
export function CropForm({ crop }: { crop: AdminCrop | null }) {
  const T = useText(CATALOG_TEXT)
  const errorText = useText(CLIENT_ERRORS)
  const router = useRouter()
  const [values, setValues] = React.useState<CropFormValues>(() => ({
    code: crop?.code ?? "",
    name: crop?.name ?? "",
    description: crop?.description ?? "",
    careGuide: crop?.careGuide ?? "",
    wateringIntervalDays: crop?.wateringIntervalDays
      ? String(crop.wateringIntervalDays)
      : "",
    fertilizingIntervalDays: crop?.fertilizingIntervalDays
      ? String(crop.fertilizingIntervalDays)
      : "",
    healthyClassCode: crop?.healthyClassCode ?? "",
    image: null,
    removeImage: false,
  }))
  const [errors, setErrors] = React.useState<Errors>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  function set<K extends keyof CropFormValues>(
    key: K,
    value: CropFormValues[K]
  ) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function validate(): boolean {
    const next: Errors = {}
    const code = values.code.trim()
    if (!code) next.code = T.REQUIRED
    else if (!CROP_CODE_PATTERN.test(code)) next.code = T.CROP_CODE_FORMAT
    if (!values.name.trim()) next.name = T.REQUIRED
    for (const key of [
      "wateringIntervalDays",
      "fertilizingIntervalDays",
    ] as const) {
      if (!isValidDays(values[key])) next[key] = T.DAYS_RANGE
    }
    setErrors(next)
    setFormError(next.code === T.REQUIRED || next.name ? T.REQUIRED : null)
    scrollToFirst(next)
    return Object.keys(next).length === 0
  }

  /** Cuộn và chuyển focus tới trường lỗi đầu tiên, như S2 (screens/catalog.md S5 "Kiểm tra… như S2"). */
  function scrollToFirst(errs: Errors) {
    const first = FIELD_ORDER.find((key) => errs[key])
    if (!first) return
    const el = document.getElementById(FIELD_IDS[first])
    if (!el) return
    el.scrollIntoView({ behavior: "smooth", block: "center" })
    el.focus({ preventScroll: true })
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    setFormError(null)
    try {
      if (crop) {
        await catalogApi.updateCrop(crop.id, values)
        notify(T.UPDATED, { tone: "success" })
      } else {
        await catalogApi.createCrop(values)
        notify(T.CROP_ADDED, { tone: "success" })
      }
      router.replace(ROUTES.catalogCrops)
    } catch (error) {
      const fields = fieldErrors(error) as Errors
      setErrors(fields)
      // Lỗi theo trường hiện dưới đúng trường (screens S5 "như S2"), không lặp ở lỗi chung.
      setFormError(
        Object.keys(fields).length > 0
          ? null
          : isApiError(error)
            ? error.message
            : errorText.INTERNAL_ERROR
      )
      setSaving(false)
      scrollToFirst(fields)
    }
  }

  /**
   * Thiếu trường bắt buộc (C4 6.1): chỉ đánh dấu ô, câu báo lỗi hiện một lần ở `FormError`
   * trên footer (như form cây của `my_plants`).
   */
  const fieldMessage = (name: keyof CropFormValues) =>
    isRequiredMessage(errors[name]) ? undefined : errors[name]
  const invalid = (name: keyof CropFormValues) =>
    errors[name] ? true : undefined
  const currentUrl = values.removeImage ? null : (crop?.imageUrl ?? null)

  return (
    <form noValidate onSubmit={submit} className={FORM_GRID_CLASS}>
      <Card className={FORM_CARD_CLASS}>
        <FieldGroup>
          <TextField
            id="crop-code"
            label={T.CROP_CODE}
            required
            value={values.code}
            maxLength={LIMITS.cropCode}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            error={fieldMessage("code")}
            aria-invalid={invalid("code")}
            help={T.CROP_CODE_HINT}
            onChange={(e) => set("code", e.target.value.toUpperCase())}
          />
          <TextField
            id="crop-name"
            label={T.CROP_NAME}
            required
            value={values.name}
            maxLength={LIMITS.cropName}
            autoComplete="off"
            error={fieldMessage("name")}
            aria-invalid={invalid("name")}
            onChange={(e) => set("name", e.target.value)}
          />
          <TextareaField
            id="crop-description"
            label={T.DESCRIPTION}
            value={values.description}
            maxLength={LIMITS.description}
            rows={3}
            error={errors.description}
            onChange={(e) => set("description", e.target.value)}
          />
          <TextareaField
            id="crop-careGuide"
            label={T.CARE_GUIDE}
            value={values.careGuide}
            maxLength={LIMITS.content}
            rows={5}
            error={errors.careGuide}
            help={T.CARE_GUIDE_HINT}
            onChange={(e) => set("careGuide", e.target.value)}
          />
          <div className="grid gap-1">
            <div className="grid gap-5 md:grid-cols-2 md:gap-4">
              <TextField
                id="crop-watering"
                label={T.WATERING}
                type="number"
                inputMode="numeric"
                min={1}
                max={365}
                value={values.wateringIntervalDays}
                error={errors.wateringIntervalDays}
                onChange={(e) => set("wateringIntervalDays", e.target.value)}
              />
              <TextField
                id="crop-fertilizing"
                label={T.FERTILIZING}
                type="number"
                inputMode="numeric"
                min={1}
                max={365}
                value={values.fertilizingIntervalDays}
                error={errors.fertilizingIntervalDays}
                onChange={(e) => set("fertilizingIntervalDays", e.target.value)}
              />
            </div>
            <FieldDescription>{T.INTERVAL_HINT}</FieldDescription>
          </div>
        </FieldGroup>
      </Card>

      {/* Thẻ phụ (D7): ảnh, mã lớp khoẻ mạnh; nhóm nút bám đáy thẻ khi thẻ cao hơn nội dung. */}
      <Card className={FORM_CARD_CLASS}>
        <FieldGroup>
          <div id="crop-image" className="grid scroll-mt-6 gap-2">
            {/* `stacked`: ảnh xem trước rộng hết thẻ phụ, tỉ lệ 4:3 (D7). */}
            <ImagePicker
              layout="stacked"
              label={T.CROP_IMAGE}
              value={values.image}
              currentUrl={currentUrl}
              removeLabel={T.REMOVE_IMAGE}
              onChange={(image) => set("image", image)}
              disabled={saving}
            />
            {currentUrl && !values.image && (
              <Button
                type="button"
                variant="text"
                size="sm"
                className={`justify-self-start ${BUTTON_TOUCH_CLASS}`}
                disabled={saving}
                onClick={() => set("removeImage", true)}
              >
                <X aria-hidden />
                {T.REMOVE_IMAGE}
              </Button>
            )}
            <FieldError role="alert">{errors.image}</FieldError>
          </div>
          <ClassCodeField
            id="crop-healthyClassCode"
            label={T.HEALTHY_CLASS_CODE}
            value={values.healthyClassCode}
            current={crop?.healthyClassCode ?? null}
            error={errors.healthyClassCode}
            disabled={saving}
            onChange={(code) => set("healthyClassCode", code)}
          />
        </FieldGroup>
        <div className="mt-auto grid gap-3 pt-2">
          <FormError message={formError} />
          <div className="flex flex-col-reverse gap-3 md:flex-row md:gap-2">
            <Button
              type="button"
              variant="secondary-gray"
              className="md:flex-1"
              disabled={saving}
              onClick={() => router.push(ROUTES.catalogCrops)}
            >
              {T.CANCEL}
            </Button>
            <Button type="submit" className="md:flex-1" loading={saving}>
              {T.SAVE}
            </Button>
          </div>
        </div>
      </Card>
    </form>
  )
}

/** Khung chờ đúng hình S5 sửa (v4 D7): thẻ chính 4 trường + thẻ phụ ảnh, mã lớp và nhóm nút. */
export function CropFormSkeleton() {
  const ui = useText(UI_TEXT)
  return (
    <div role="status" aria-live="polite" className={FORM_GRID_CLASS}>
      <span className="sr-only">{ui.LOADING}</span>
      <Card className={cn(FORM_CARD_CLASS, "gap-5")} aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="grid gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className={i >= 2 ? "h-20 w-full" : "h-12 w-full"} />
          </div>
        ))}
      </Card>
      <Card className={cn(FORM_CARD_CLASS, "gap-5")} aria-hidden>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="aspect-4/3 w-full rounded-lg" />
        <Skeleton className="h-12 w-full" />
        <div className="mt-auto flex gap-2">
          <Skeleton className="h-12 flex-1 rounded-full" />
          <Skeleton className="h-12 flex-1 rounded-full" />
        </div>
      </Card>
    </div>
  )
}
