"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Trash2 } from "lucide-react"

import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import { FormError, TextareaField, TextField } from "@/components/ds/field"
import { FilterChipGroup } from "@/components/ds/filter-chip"
import { PublishStatusTag } from "@/components/ds/publish-status"
import { Segmented } from "@/components/ds/segmented"
import { SwitchField } from "@/components/ds/switch"
import { notify } from "@/components/ds/toast"
import { Button, BUTTON_TOUCH_CLASS } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
} from "@/components/ui/field"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { catalogApi } from "@/lib/api/catalog"
import {
  CATALOG_TEXT,
  LIMITS,
  PUBLISH_STATUS_DISPLAY,
  SEVERITY_CHOICE,
  isRequiredMessage,
  isValidDays,
} from "@/lib/catalog/text"
import { UI_TEXT, useText } from "@/lib/i18n"
import { PATHOGEN_GROUP_LABEL } from "@/lib/library/text"
import { diseaseEditHref, ROUTES } from "@/lib/navigation"
import { useBackNavigation } from "@/lib/navigation-history"
import type {
  AdminDisease,
  DiseaseFormValues,
  GalleryImage,
} from "@/lib/types/catalog"
import type { PathogenGroup, Severity } from "@/lib/types/domain"
import { cn } from "@/lib/utils"

import { FORM_CARD_CLASS, FORM_GRID_CLASS } from "./form-parts"

import { ClassCodeField } from "./class-code-field"
import { DiseasePreview, type PreviewSource } from "./disease-preview"
import { ImageGallery } from "./image-gallery"

type Mode =
  | { kind: "create"; classCode?: string }
  | { kind: "edit"; disease: AdminDisease }

type Errors = Partial<Record<string, string>>

const PATHOGEN_GROUPS = Object.keys(PATHOGEN_GROUP_LABEL.vi) as PathogenGroup[]
const SEVERITIES = Object.keys(SEVERITY_CHOICE.vi) as Severity[]
/** Trường nội dung và khoá nhãn trong `CATALOG_TEXT`. */
const CONTENT_FIELDS = [
  ["symptoms", "SYMPTOMS"],
  ["causes", "CAUSES"],
  ["prevention", "PREVENTION"],
  ["treatment", "TREATMENT"],
] as const
/** BR-06: bắt buộc khi công khai. */
const PUBLISH_FIELDS = ["summary", "symptoms", "treatment"] as const
/**
 * Chip trong form xuống dòng ở mọi bề rộng để thấy hết lựa chọn (screens S2). Ba nhóm chip bắt
 * buộc ("Loại cây", "Nhóm tác nhân", "Mức độ nguy hại") dùng cỡ lựa chọn 40 (DS 7.7 bản 2.1).
 */
const WRAP_CHIPS = "flex-wrap overflow-visible py-0"

function valuesFrom(d: AdminDisease | null, classCode = ""): DiseaseFormValues {
  return {
    cropId: d?.crop.id ?? null,
    name: d?.name ?? "",
    pathogen: d?.pathogen ?? "",
    pathogenGroup: d?.pathogenGroup ?? null,
    severity: d?.severity ?? null,
    classCode: d ? (d.classCode ?? "") : classCode,
    summary: d?.summary ?? "",
    symptoms: d?.symptoms ?? "",
    causes: d?.causes ?? "",
    prevention: d?.prevention ?? "",
    treatment: d?.treatment ?? "",
    recheckDays: d?.recheckDays ? String(d.recheckDays) : "",
    isFeatured: d?.isFeatured ?? false,
    status: d?.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
    images: (d?.images ?? []).map((img): GalleryImage => ({
      key: `img-${img.id}`,
      kind: "existing",
      id: img.id,
      url: img.url,
      caption: img.caption ?? "",
    })),
  }
}

function revokeNew(images: GalleryImage[]) {
  for (const img of images) if (img.kind === "new") URL.revokeObjectURL(img.url)
}

/**
 * S2 Thêm bệnh · Sửa bệnh (US-02, 03, 05, 07; BR-02 → 06, 09, 10; OQ-53 → 58;
 * design_system/screens/catalog.md, DS2-11; v4 Figma D4): từ 1024 lưới 2 : 1 cách 24, hàng 1 là
 * "Thông tin chung" + "Xuất bản", hàng 2 là "Nội dung hiển thị" + "Ảnh minh hoạ" (thẻ cùng hàng
 * bằng đáy, nhóm nút của "Xuất bản" bám đáy thẻ). Dưới 1024 một cột theo thứ tự DOM: chung, nội
 * dung, ảnh, xuất bản. Dưới 768 nút "Lưu" dính đáy. Thiếu trường bắt buộc thì chỉ đánh dấu
 * trường và báo câu C4 6.1 một lần trên nhóm nút.
 */
export function DiseaseForm({ mode }: { mode: Mode }) {
  const T = useText(CATALOG_TEXT)
  const ui = useText(UI_TEXT)
  const errorText = useText(CLIENT_ERRORS)
  const publishStatus = useText(PUBLISH_STATUS_DISPLAY)
  const severityChoice = useText(SEVERITY_CHOICE)
  const pathogenGroupLabel = useText(PATHOGEN_GROUP_LABEL)
  const router = useRouter()
  const goBack = useBackNavigation(ROUTES.catalog)
  const crops = useApiRequest("admin-crops", (signal) =>
    catalogApi.crops(signal)
  )
  const [disease, setDisease] = React.useState<AdminDisease | null>(
    mode.kind === "edit" ? mode.disease : null
  )
  const [values, setValues] = React.useState<DiseaseFormValues>(() =>
    valuesFrom(
      mode.kind === "edit" ? mode.disease : null,
      mode.kind === "create" ? (mode.classCode ?? "") : ""
    )
  )
  const [errors, setErrors] = React.useState<Errors>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [statusBusy, setStatusBusy] = React.useState(false)
  const [previewOpen, setPreviewOpen] = React.useState(false)
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)
  const [confirmLeave, setConfirmLeave] = React.useState(false)

  const baseline = React.useMemo(
    () =>
      valuesFrom(
        disease,
        disease === null && mode.kind === "create"
          ? (mode.classCode ?? "")
          : ""
      ),
    [disease, mode]
  )
  const isDirty =
    !saving &&
    !deleting &&
    (values.cropId !== baseline.cropId ||
      values.name !== baseline.name ||
      values.pathogen !== baseline.pathogen ||
      values.pathogenGroup !== baseline.pathogenGroup ||
      values.severity !== baseline.severity ||
      values.classCode !== baseline.classCode ||
      values.summary !== baseline.summary ||
      values.symptoms !== baseline.symptoms ||
      values.causes !== baseline.causes ||
      values.prevention !== baseline.prevention ||
      values.treatment !== baseline.treatment ||
      values.recheckDays !== baseline.recheckDays ||
      values.isFeatured !== baseline.isFeatured ||
      values.status !== baseline.status ||
      values.images.length !== baseline.images.length ||
      values.images.some(
        (img, i) =>
          img.key !== baseline.images[i]?.key ||
          img.caption !== baseline.images[i]?.caption
      ))

  React.useEffect(() => {
    if (!isDirty) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty])

  // Thu hồi URL tạm của ảnh mới khi rời form.
  const imagesRef = React.useRef(values.images)
  React.useEffect(() => {
    imagesRef.current = values.images
  })
  React.useEffect(() => () => revokeNew(imagesRef.current), [])

  /** Bệnh đã công khai: không còn trường trạng thái, đổi bằng "Ẩn" / "Hiện" (OQ-54). */
  const statusEditable = disease === null || disease.status === "DRAFT"
  const resultingStatus = statusEditable ? values.status : disease.status
  const busy = saving || statusBusy || deleting

  function set<K extends keyof DiseaseFormValues>(
    key: K,
    value: DiseaseFormValues[K]
  ) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  /**
   * Thiếu trường bắt buộc (C4 6.1): chỉ đánh dấu trường (viền đỏ, `aria-invalid`), câu báo
   * lỗi hiện một lần ở `FormError` trên nhóm nút. Lỗi khác (từ API, khoảng số) hiện dưới
   * đúng trường.
   */
  const fieldMessage = (name: string) =>
    isRequiredMessage(errors[name]) ? undefined : errors[name]
  const invalid = (name: string) => (errors[name] ? true : undefined)

  /** Trường cơ bản (luôn bắt buộc); dùng cả cho "Xem trước". */
  function basicErrors(): Errors {
    const next: Errors = {}
    if (values.cropId === null) next.cropId = T.REQUIRED
    if (!values.name.trim()) next.name = T.REQUIRED
    if (!values.pathogenGroup) next.pathogenGroup = T.REQUIRED
    if (!values.severity) next.severity = T.REQUIRED
    return next
  }

  function scrollToField(name: string) {
    const target = document.getElementById(`disease-${name}`)
    if (!target) return
    target.scrollIntoView({ behavior: "smooth", block: "center" })
    const focusable = target.matches("input, textarea, select, button")
      ? target
      : target.querySelector<HTMLElement>(
          '[data-slot="filter-chip"], input, textarea, select, button'
        )
    focusable?.focus({ preventScroll: true })
  }

  function validate(): boolean {
    const next = basicErrors()
    if (resultingStatus === "PUBLISHED") {
      for (const f of PUBLISH_FIELDS)
        if (!values[f].trim()) next[f] = T.REQUIRED
    }
    if (!isValidDays(values.recheckDays)) next.recheckDays = T.DAYS_RANGE
    setErrors(next)
    const missing = Object.values(next).some((m) => m === T.REQUIRED)
    setFormError(missing ? T.REQUIRED : null)
    const first = Object.keys(next)[0]
    if (first) {
      scrollToField(first)
      return false
    }
    return true
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    setFormError(null)
    try {
      if (disease === null) {
        const created = await catalogApi.createDisease(values)
        notify(T.DISEASE_ADDED, { tone: "success" })
        router.replace(diseaseEditHref(created.id))
        return
      }
      const updated = await catalogApi.updateDisease(
        disease.id,
        values,
        statusEditable
      )
      notify(T.UPDATED, { tone: "success" })
      revokeNew(values.images)
      setDisease(updated)
      setValues(valuesFrom(updated))
      setErrors({})
      setSaving(false)
    } catch (error) {
      const fields = fieldErrors(error)
      const imageError = Object.entries(fields).find(
        ([f]) => f === "images" || f.startsWith("imageLayout")
      )?.[1]
      setErrors({ ...fields, images: imageError })
      // Lỗi theo trường hiện dưới đúng trường (screens S2 "Kiểm tra"), không lặp ở lỗi chung.
      setFormError(
        Object.keys(fields).length > 0
          ? null
          : isApiError(error)
            ? error.message
            : errorText.INTERNAL_ERROR
      )
      setSaving(false)
      const first = Object.keys(fields)[0]
      if (first)
        scrollToField(first.startsWith("imageLayout") ? "images" : first)
    }
  }

  async function toggleStatus() {
    if (!disease) return
    const next = disease.status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED"
    setStatusBusy(true)
    try {
      const updated = await catalogApi.setDiseaseStatus(disease.id, next)
      setDisease(updated)
      notify(next === "HIDDEN" ? T.DISEASE_HIDDEN : T.DISEASE_SHOWN, {
        tone: "success",
      })
    } catch (error) {
      notify(isApiError(error) ? error.message : errorText.INTERNAL_ERROR, {
        tone: "danger",
      })
    } finally {
      setStatusBusy(false)
    }
  }

  async function remove() {
    if (!disease) return
    setDeleting(true)
    try {
      await catalogApi.removeDisease(disease.id)
      notify(T.DISEASE_DELETED, { tone: "success" })
      router.replace(ROUTES.catalog)
    } catch (error) {
      setDeleteOpen(false)
      setDeleting(false)
      notify(isApiError(error) ? error.message : errorText.INTERNAL_ERROR, {
        tone: "danger",
      })
    }
  }

  function openPreview() {
    const next = basicErrors()
    const first = Object.keys(next)[0]
    if (first) {
      setErrors((e) => ({ ...e, ...next }))
      setFormError(T.REQUIRED)
      scrollToField(first)
      return
    }
    setPreviewOpen(true)
  }

  const crop = crops.data?.find((c) => c.id === values.cropId)
  const preview: PreviewSource | null =
    crop && values.pathogenGroup && values.severity
      ? {
          id: disease?.id ?? null,
          crop: { id: crop.id, code: crop.code, name: crop.name },
          name: values.name,
          pathogen: values.pathogen,
          pathogenGroup: values.pathogenGroup,
          severity: values.severity,
          summary: values.summary,
          symptoms: values.symptoms,
          causes: values.causes,
          prevention: values.prevention,
          treatment: values.treatment,
          images: values.images.map((img) => ({
            url: img.url,
            caption: img.caption,
          })),
          published: disease?.status === "PUBLISHED",
        }
      : null

  const cropLocked = disease?.cropLocked ?? false

  return (
    <form
      noValidate
      onSubmit={submit}
      className={cn(FORM_GRID_CLASS, "max-md:pb-16")}
    >
      <Card className={cn(FORM_CARD_CLASS, "lg:col-start-1 lg:row-start-1")}>
        <CardHeader>
          <CardTitle level="section">{T.GROUP_GENERAL}</CardTitle>
        </CardHeader>
        <FieldGroup>
          <ChipField
            id="disease-cropId"
            label={T.CROP}
            required
            invalid={invalid("cropId")}
            error={fieldMessage("cropId")}
            help={cropLocked ? T.CROP_LOCKED : undefined}
          >
            {crops.data ? (
              <FilterChipGroup<number | null>
                label={T.CROP}
                options={crops.data
                  .filter((c) => !cropLocked || c.id === values.cropId)
                  .map((c) => ({
                    value: c.id,
                    label:
                      c.status === "HIDDEN"
                        ? `${c.name} ${T.CROP_HIDDEN_SUFFIX}`
                        : c.name,
                  }))}
                value={values.cropId}
                onChange={(id) => set("cropId", id)}
                invalid={invalid("cropId")}
                disabled={cropLocked}
                size="choice"
                className={WRAP_CHIPS}
              />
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
          </ChipField>
          <TextField
            id="disease-name"
            label={T.NAME}
            required
            value={values.name}
            maxLength={LIMITS.diseaseName}
            autoComplete="off"
            error={fieldMessage("name")}
            aria-invalid={invalid("name")}
            onChange={(e) => set("name", e.target.value)}
          />
          <TextField
            id="disease-pathogen"
            label={T.PATHOGEN}
            value={values.pathogen}
            maxLength={LIMITS.pathogen}
            autoComplete="off"
            placeholder={T.PATHOGEN_HINT}
            error={errors.pathogen}
            onChange={(e) => set("pathogen", e.target.value)}
          />
          <ChipField
            id="disease-pathogenGroup"
            label={T.PATHOGEN_GROUP}
            required
            invalid={invalid("pathogenGroup")}
            error={fieldMessage("pathogenGroup")}
          >
            <FilterChipGroup<PathogenGroup | null>
              label={T.PATHOGEN_GROUP}
              options={PATHOGEN_GROUPS.map((g) => ({
                value: g,
                label: pathogenGroupLabel[g],
              }))}
              value={values.pathogenGroup}
              onChange={(g) => set("pathogenGroup", g)}
              invalid={invalid("pathogenGroup")}
              size="choice"
              className={WRAP_CHIPS}
            />
          </ChipField>
          <ChipField
            id="disease-severity"
            label={T.SEVERITY}
            required
            invalid={invalid("severity")}
            error={fieldMessage("severity")}
          >
            <FilterChipGroup<Severity | null>
              label={T.SEVERITY}
              options={SEVERITIES.map((s) => ({
                value: s,
                label: severityChoice[s],
              }))}
              value={values.severity}
              onChange={(s) => set("severity", s)}
              invalid={invalid("severity")}
              size="choice"
              className={WRAP_CHIPS}
            />
          </ChipField>
          <ClassCodeField
            id="disease-classCode"
            label={T.CLASS_CODE}
            value={values.classCode}
            current={disease?.classCode ?? null}
            error={errors.classCode}
            disabled={busy}
            onChange={(code) => set("classCode", code)}
          />
        </FieldGroup>
      </Card>

      <Card className={cn(FORM_CARD_CLASS, "lg:col-start-1 lg:row-start-2")}>
        <CardHeader>
          <CardHeading>
            <CardTitle level="section">{T.GROUP_CONTENT}</CardTitle>
            <CardDescription>{T.CONTENT_HINT}</CardDescription>
          </CardHeading>
        </CardHeader>
        <FieldGroup>
          <TextareaField
            id="disease-summary"
            label={T.SUMMARY}
            value={values.summary}
            maxLength={LIMITS.summary}
            rows={3}
            error={fieldMessage("summary")}
            aria-invalid={invalid("summary")}
            onChange={(e) => set("summary", e.target.value)}
          />
          {CONTENT_FIELDS.map(([key, labelKey]) => (
            <TextareaField
              key={key}
              id={`disease-${key}`}
              label={T[labelKey]}
              value={values[key]}
              maxLength={LIMITS.content}
              rows={5}
              error={fieldMessage(key)}
              aria-invalid={invalid(key)}
              onChange={(e) => set(key, e.target.value)}
            />
          ))}
        </FieldGroup>
      </Card>

      <Card className={cn(FORM_CARD_CLASS, "lg:col-start-2 lg:row-start-2")}>
        <CardHeader>
          <CardTitle
            level="section"
            id="disease-images"
            className="scroll-mt-6"
          >
            {T.GROUP_IMAGES}
          </CardTitle>
        </CardHeader>
        <ImageGallery
          images={values.images}
          onChange={(images) => set("images", images)}
          error={errors.images}
          disabled={busy}
        />
      </Card>

      {/* Thẻ phụ "Xuất bản" (D4): từ 1024 cột phải hàng 1, cao bằng "Thông tin chung". */}
      <aside className="flex min-w-0 lg:col-start-2 lg:row-start-1">
        <Card className={cn(FORM_CARD_CLASS, "flex-1")}>
          <CardHeader>
            <CardTitle level="section">{T.GROUP_PUBLISH}</CardTitle>
          </CardHeader>
          <FieldGroup>
            {statusEditable ? (
              <Field>
                <Label id="disease-status-label">{T.STATUS}</Label>
                <Segmented<"DRAFT" | "PUBLISHED">
                  label={T.STATUS}
                  options={(["DRAFT", "PUBLISHED"] as const).map((s) => ({
                    value: s,
                    label: publishStatus[s].label,
                  }))}
                  value={values.status}
                  onChange={(s) => set("status", s)}
                />
              </Field>
            ) : (
              <Field>
                <Label>{T.STATUS}</Label>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <PublishStatusTag status={disease.status} />
                  <Button
                    type="button"
                    variant="secondary-gray"
                    size="sm"
                    className={BUTTON_TOUCH_CLASS}
                    loading={statusBusy}
                    disabled={saving || deleting}
                    onClick={() => void toggleStatus()}
                  >
                    {disease.status === "PUBLISHED" ? (
                      <EyeOff aria-hidden />
                    ) : (
                      <Eye aria-hidden />
                    )}
                    {disease.status === "PUBLISHED" ? T.HIDE : T.SHOW}
                  </Button>
                </div>
              </Field>
            )}
            <SwitchField
              id="disease-featured"
              label={T.FEATURED_FIELD}
              checked={values.isFeatured}
              help={T.FEATURED_HINT}
              disabled={busy}
              onChange={(on) => set("isFeatured", on)}
            />
            <TextField
              id="disease-recheckDays"
              label={T.RECHECK_DAYS}
              type="number"
              inputMode="numeric"
              min={1}
              max={365}
              value={values.recheckDays}
              error={errors.recheckDays}
              help={T.RECHECK_HINT}
              onChange={(e) => set("recheckDays", e.target.value)}
            />
          </FieldGroup>
          {/* Nhóm nút bám đáy thẻ khi thẻ cao hơn nội dung (từ 1024, D4). */}
          <div className="mt-auto grid gap-3 pt-2">
            <FormError message={formError} />
            <Button
              type="button"
              variant="secondary-brand"
              className="w-full"
              disabled={busy}
              onClick={openPreview}
            >
              <Eye aria-hidden />
              {T.PREVIEW}
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary-gray"
                className="flex-1"
                disabled={busy}
                onClick={() => (isDirty ? setConfirmLeave(true) : goBack())}
              >
                {T.CANCEL}
              </Button>
              <Button
                type="submit"
                className="flex-1 max-md:hidden"
                loading={saving}
                disabled={statusBusy || deleting}
              >
                {T.SAVE}
              </Button>
            </div>
          </div>
          {disease && (
            <div className="border-t border-line-subtlest pt-4">
              <Button
                type="button"
                variant="tertiary-negative"
                disabled={busy}
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 aria-hidden />
                {T.DELETE_DISEASE}
              </Button>
            </div>
          )}
        </Card>
      </aside>

      {/* Dưới 768: "Lưu" dính đáy kèm nền chuyển mờ tránh đè cắt nội dung (khu quản trị không có dock). */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-canvas via-canvas/95 to-transparent px-4 pt-6 pb-[calc(16px+env(safe-area-inset-bottom,0px))] md:hidden">
        <Button
          type="submit"
          size="lg"
          className="pointer-events-auto w-full"
          loading={saving}
          disabled={statusBusy || deleting}
        >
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

      {preview && (
        <DiseasePreview
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          source={preview}
        />
      )}
      {disease && (
        <ConfirmDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          title={T.DELETE_TITLE(disease.name)}
          description={T.DELETE_BODY}
          confirmLabel={T.DELETE_DISEASE}
          cancelLabel={T.CANCEL}
          onConfirm={() => void remove()}
          busy={deleting}
        />
      )}
    </form>
  )
}

/**
 * Nhãn + nhóm chip + dòng lỗi hoặc gợi ý (DS 7.2). Thiếu lựa chọn bắt buộc thì nhóm chip
 * nhận `invalid` (viền chip `border-line-danger`), câu báo lỗi chung nằm ở `FormError`.
 */
function ChipField({
  id,
  label,
  required,
  invalid,
  error,
  help,
  children,
}: {
  id: string
  label: string
  required?: boolean
  invalid?: boolean
  error?: string
  help?: string
  children: React.ReactNode
}) {
  const message = error ?? help
  const helpId = message ? `${id}-help` : undefined
  return (
    <Field id={id} invalid={Boolean(invalid)} className="scroll-mt-6">
      <Label id={`${id}-label`} required={required}>
        {label}
      </Label>
      <div
        aria-labelledby={`${id}-label`}
        aria-describedby={helpId}
        className="min-w-0"
      >
        {children}
      </div>
      {error ? (
        <FieldError id={helpId}>{error}</FieldError>
      ) : (
        help && <FieldDescription id={helpId}>{help}</FieldDescription>
      )}
    </Field>
  )
}

/**
 * Khung chờ đúng hình S2 (v4 D4): "Thông tin chung", "Nội dung hiển thị", "Ảnh minh hoạ" và thẻ
 * "Xuất bản" (chỉ từ 1024), xếp như form thật.
 */
export function DiseaseFormSkeleton() {
  const ui = useText(UI_TEXT)
  const cards = [
    { fields: 4, tall: false, place: "lg:col-start-1 lg:row-start-1" },
    { fields: 3, tall: true, place: "lg:col-start-1 lg:row-start-2" },
    { fields: 1, tall: true, place: "lg:col-start-2 lg:row-start-2" },
  ]
  return (
    <div role="status" aria-live="polite" className={FORM_GRID_CLASS}>
      <span className="sr-only">{ui.LOADING}</span>
      {cards.map(({ fields, tall, place }, i) => (
        <Card
          key={i}
          className={cn(FORM_CARD_CLASS, "gap-5", place)}
          aria-hidden
        >
          <Skeleton className="h-5 w-40" />
          {Array.from({ length: fields }, (_, j) => (
            <div key={j} className="grid gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className={tall ? "h-20 w-full" : "h-12 w-full"} />
            </div>
          ))}
        </Card>
      ))}
      <Card
        className={cn(
          FORM_CARD_CLASS,
          "hidden gap-5 lg:col-start-2 lg:row-start-1 lg:flex"
        )}
        aria-hidden
      >
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-6 w-40" />
        <Skeleton className="mt-auto h-12 w-full rounded-full" />
        <Skeleton className="h-12 w-full rounded-full" />
      </Card>
    </div>
  )
}
