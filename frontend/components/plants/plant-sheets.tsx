"use client"

import * as React from "react"

import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import { DateTextField, FormError, TextareaField } from "@/components/ds/field"
import { FilterChipGroup } from "@/components/ds/filter-chip"
import { ImagePicker } from "@/components/ds/image-picker"
import { Sheet } from "@/components/ds/sheet"
import { notify } from "@/components/ds/toast"
import { Button, BUTTON_TOUCH_CLASS } from "@/components/ui/button"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { plantsApi } from "@/lib/api/plants"
import { pickText, useText } from "@/lib/i18n"
import { MANUAL_STATUS_LABEL, PLANTS_TEXT, todayInput } from "@/lib/plants/text"
import type {
  ManualStatus,
  PlantDetail,
  PlantLogView,
} from "@/lib/types/plants"

function messageOf(error: unknown): string {
  return isApiError(error)
    ? error.message
    : pickText(CLIENT_ERRORS).INTERNAL_ERROR
}

/** H2 Cập nhật tình trạng (BR-08; OQ-47; v4 Figma O1, MS1): chỉ các lựa chọn được phép. */
export function StatusSheet({
  plant,
  open,
  onOpenChange,
  onSaved,
}: {
  plant: PlantDetail
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: (plant: PlantDetail) => void
}) {
  const T = useText(PLANTS_TEXT)
  const statusLabel = useText(MANUAL_STATUS_LABEL)
  const formId = React.useId()
  const [status, setStatus] = React.useState<ManualStatus | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  function handleOpenChange(next: boolean) {
    if (!next) {
      setStatus(null)
      setError(null)
    }
    onOpenChange(next)
  }

  async function save(e?: React.FormEvent) {
    e?.preventDefault()
    if (!status) return
    setSaving(true)
    setError(null)
    try {
      const updated = await plantsApi.changeStatus(plant.id, status)
      notify(T.STATUS_SAVED, { tone: "success" })
      onSaved(updated)
      handleOpenChange(false)
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={handleOpenChange}
      title={T.UPDATE_STATUS}
      busy={saving}
      footer={
        <>
          <Button
            variant="secondary-gray"
            disabled={saving}
            onClick={() => handleOpenChange(false)}
          >
            {T.CANCEL}
          </Button>
          <Button
            type="submit"
            form={formId}
            disabled={!status}
            loading={saving}
          >
            {T.SAVE}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={save} className="grid gap-4">
        <FilterChipGroup<ManualStatus | null>
          label={T.UPDATE_STATUS}
          options={plant.allowedStatusChanges.map((s) => ({
            value: s,
            label: statusLabel[s],
          }))}
          value={status}
          onChange={setStatus}
          // Lựa chọn bắt buộc trong form: chip cỡ 40 (DS 7.7; v4 Figma O1, MS1).
          size="choice"
          className="flex-wrap overflow-visible py-0"
        />
        <FormError message={error} />
      </form>
    </Sheet>
  )
}

/** H3 Thêm ghi chú (BR-09; v4 Figma O2, MS2): nội dung bắt buộc, ngày mặc định hôm nay, ảnh tuỳ chọn. */
export function CareNoteSheet({
  plantId,
  log,
  open,
  onOpenChange,
  onSaved,
}: {
  plantId: number
  /** Có thì là "Sửa ghi chú" (BR-09a, OQ-117); nơi dùng đặt `key` theo ghi chú. */
  log?: PlantLogView | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const T = useText(PLANTS_TEXT)
  const formId = React.useId()
  const [today] = React.useState(() => todayInput())
  const [content, setContent] = React.useState(log?.content ?? "")
  const [actionDate, setActionDate] = React.useState(log?.actionDate ?? today)
  const [image, setImage] = React.useState<Blob | null>(null)
  /** Sửa: người dùng bấm "Xoá ảnh" để bỏ ảnh đang có (gửi `removeImage`). */
  const [removeImage, setRemoveImage] = React.useState(false)
  const currentUrl = log && !removeImage ? log.imageUrl : null
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  function reset() {
    setContent("")
    setActionDate(today)
    setImage(null)
    setErrors({})
    setFormError(null)
  }

  async function save(e?: React.FormEvent) {
    e?.preventDefault()
    const next: Record<string, string> = {}
    if (!content.trim()) next.content = T.NOTE_REQUIRED
    if (actionDate && actionDate > today) next.actionDate = T.NOTE_DATE_FUTURE
    setErrors(next)
    if (Object.keys(next).length > 0) {
      if (next.content) document.getElementById("note-content")?.focus()
      else if (next.actionDate) document.getElementById("note-date")?.focus()
      return
    }
    setSaving(true)
    setFormError(null)
    try {
      if (log) {
        await plantsApi.updateLog(plantId, log.id, {
          content,
          actionDate,
          image,
          removeImage,
        })
        notify(T.NOTE_UPDATED, { tone: "success" })
      } else {
        await plantsApi.addLog(plantId, { content, actionDate, image })
        notify(T.NOTE_ADDED, { tone: "success" })
        reset()
      }
      onSaved()
      onOpenChange(false)
    } catch (e) {
      setErrors(fieldErrors(e))
      setFormError(messageOf(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={log ? T.EDIT_NOTE : T.ADD_NOTE}
      busy={saving}
      footer={
        <>
          <Button
            variant="secondary-gray"
            disabled={saving}
            onClick={() => onOpenChange(false)}
          >
            {T.CANCEL}
          </Button>
          <Button type="submit" form={formId} loading={saving}>
            {T.SAVE}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={save} className="grid gap-4">
        <TextareaField
          id="note-content"
          label={T.NOTE_CONTENT}
          rows={4}
          maxLength={1000}
          value={content}
          placeholder={T.NOTE_PLACEHOLDER}
          error={errors.content || undefined}
          onChange={(e) => {
            setContent(e.target.value)
            setErrors((x) => ({ ...x, content: "" }))
          }}
        />
        <DateTextField
          id="note-date"
          label={T.NOTE_DATE}
          value={actionDate}
          max={today}
          error={errors.actionDate || undefined}
          onValueChange={(val) => {
            setActionDate(val)
            setErrors((x) => ({ ...x, actionDate: "" }))
          }}
          className="md:max-w-50"
        />
        <div className="grid gap-2">
          <ImagePicker
            label={T.NOTE_IMAGE}
            value={image}
            currentUrl={currentUrl}
            removeLabel={T.REMOVE_IMAGE}
            onChange={setImage}
            disabled={saving}
          />
          {currentUrl && !image && (
            <Button
              type="button"
              variant="text"
              size="sm"
              className={`justify-self-start ${BUTTON_TOUCH_CLASS}`}
              disabled={saving}
              onClick={() => setRemoveImage(true)}
            >
              {T.REMOVE_CURRENT_IMAGE}
            </Button>
          )}
        </div>
        <FormError message={formError} />
      </form>
    </Sheet>
  )
}

/**
 * H6 "Cây đã khỏi bệnh?" (Bảng 4.8; OQ-48): lượt khoẻ vừa gắn vào cây đang bệnh hoặc đang
 * điều trị. Đồng ý thì chuyển "Đã khỏi" (P6).
 */
export function RecoveredDialog({
  plant,
  open,
  onOpenChange,
  onRecovered,
}: {
  plant: { id: number; name: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  onRecovered?: (plant: PlantDetail) => void
}) {
  const T = useText(PLANTS_TEXT)
  const [saving, setSaving] = React.useState(false)

  async function confirm() {
    setSaving(true)
    try {
      const updated = await plantsApi.changeStatus(plant.id, "RECOVERED")
      notify(T.STATUS_SAVED, { tone: "success" })
      onRecovered?.(updated)
      onOpenChange(false)
    } catch (e) {
      notify(messageOf(e), { tone: "danger" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={T.RECOVERED_TITLE}
      description={<p className="m-0">{T.RECOVERED_BODY(plant.name)}</p>}
      confirmLabel={T.RECOVERED}
      cancelLabel={T.LATER}
      confirmVariant="primary"
      onConfirm={confirm}
      busy={saving}
    />
  )
}
