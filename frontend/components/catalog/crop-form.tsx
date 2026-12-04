"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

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

import { ClassCodeField } from "./class-code-field"

type Errors = Partial<Record<keyof CropFormValues, string>>

/** Thứ tự trường trên form và id ô tương ứng, để cuộn tới trường lỗi đầu tiên. */
const FIELD_ORDER = [
  "code",
  "name",
  "image",
  "description",
  "careGuide",
  "wateringIntervalDays",
  "fertilizingIntervalDays",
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
 * S5 Thêm loại cây · Sửa loại cây (US-06, 07; BR-11; OQ-17, OQ-53): mã, tên, ảnh, mô tả,
 * hướng dẫn chăm sóc, chu kỳ tưới, bón, mã lớp khoẻ mạnh. Khuôn Biểu mẫu (DS 6.6, M8): một
 * card tối đa 720, footer "Huỷ" + "Lưu" căn phải. Lưu xong về S4.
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

  /** Cuộn tới trường lỗi đầu tiên, như S2 (screens/catalog.md S5 "Kiểm tra… như S2"). */
  function scrollToFirst(errs: Errors) {
    const first = FIELD_ORDER.find((key) => errs[key])
    if (!first) return
    document
      .getElementById(FIELD_IDS[first])
      ?.scrollIntoView({ behavior: "smooth", block: "center" })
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
    <Card className="w-full max-w-(--size-form)">
      <form noValidate onSubmit={submit} className="grid gap-6">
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
          <div
            id="crop-image"
            className="grid scroll-mt-[calc(var(--size-topbar)+24px)] gap-2"
          >
            <ImagePicker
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
                {T.REMOVE_IMAGE}
              </Button>
            )}
            <FieldError role="alert">{errors.image}</FieldError>
          </div>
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
        <FormError message={formError} />
        <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end md:gap-2">
          <Button
            type="button"
            variant="secondary-gray"
            disabled={saving}
            onClick={() => router.push(ROUTES.catalogCrops)}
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

/** Khung chờ đúng hình card form 720 (S5 sửa). */
export function CropFormSkeleton() {
  const ui = useText(UI_TEXT)
  return (
    <Card
      role="status"
      aria-live="polite"
      className="w-full max-w-(--size-form) gap-5"
    >
      <span className="sr-only">{ui.LOADING}</span>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="grid gap-2" aria-hidden>
          <Skeleton className="h-4 w-28" />
          <Skeleton
            className={i === 3 ? "h-20 w-full" : "h-10 w-full md:h-8"}
          />
        </div>
      ))}
      <div className="flex justify-end gap-2" aria-hidden>
        <Skeleton className="h-10 w-20 md:h-8" />
        <Skeleton className="h-10 w-20 md:h-8" />
      </div>
    </Card>
  )
}
