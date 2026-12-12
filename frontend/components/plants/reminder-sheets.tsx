"use client"

import * as React from "react"
import { CalendarClock } from "lucide-react"

import { Alert } from "@/components/ds/alert"
import {
  DateTextField,
  FormError,
  TextareaField,
  TimeTextField,
} from "@/components/ds/field"
import { SelectField } from "@/components/ds/select-field"
import { Sheet } from "@/components/ds/sheet"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { plantsApi } from "@/lib/api/plants"
import { formatDiagnosisTime } from "@/lib/diagnosis/text"
import { pickText, useText } from "@/lib/i18n"
import {
  PLANTS_TEXT,
  REMINDER_TYPE_LABEL,
  todayInput,
  USER_REMINDER_TYPES,
} from "@/lib/plants/text"
import type {
  DefaultRecheck,
  PlantLink,
  ReminderSuggestion,
  ReminderType,
  ReminderView,
} from "@/lib/types/plants"

import { RecoveredDialog } from "./plant-sheets"

function messageOf(error: unknown): string {
  return isApiError(error)
    ? error.message
    : pickText(CLIENT_ERRORS).INTERNAL_ERROR
}

const pad = (n: number) => String(n).padStart(2, "0")

/** Giá trị mặc định: tròn giờ kế tiếp (qua nửa đêm thì sang ngày mai), theo giờ máy. */
function nextWholeHour(now: Date = new Date()): { date: string; time: string } {
  const next = new Date(now)
  next.setMinutes(0, 0, 0)
  next.setHours(next.getHours() + 1)
  return { date: todayInput(next), time: `${pad(next.getHours())}:00` }
}

/** Ngày và giờ (theo giờ máy) của một lịch nhắc đang có, để điền sẵn form sửa. */
function localParts(iso: string): { date: string; time: string } {
  const at = new Date(iso)
  return {
    date: todayInput(at),
    time: `${pad(at.getHours())}:${pad(at.getMinutes())}`,
  }
}

/** OQ-83: đặt lịch trong vòng 365 ngày tới (backend kiểm lại). */
function maxDateInput(now: Date = new Date()): string {
  const d = new Date(now)
  d.setDate(d.getDate() + 365)
  return todayInput(d)
}

type ReminderField = "type" | "date" | "time" | "note"

/**
 * H4 "Đặt lịch nhắc" (BR-14, OQ-83; v4 Figma O3, MS3): loại lịch nhắc, ngày và giờ, ghi chú tuỳ chọn.
 * Thời điểm ghép theo giờ máy rồi gửi ISO 8601 (UTC); backend kiểm sau hiện tại và trong 365
 * ngày. Lỗi `remindAt` của backend hiện dưới ô giờ.
 * Có `reminder` thì là H4a "Sửa lịch nhắc" (BR-14a, OQ-117): điền sẵn giá trị đang có, lưu bằng
 * R3. Nơi dùng đặt `key` theo lịch nhắc để form dựng lại mỗi lần mở.
 */
export function ReminderSheet({
  plantId,
  reminder,
  open,
  onOpenChange,
  onSaved,
}: {
  plantId: number
  reminder?: ReminderView | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const T = useText(PLANTS_TEXT)
  const typeLabel = useText(REMINDER_TYPE_LABEL)
  const formId = React.useId()
  const [initial] = React.useState(() =>
    reminder ? localParts(reminder.nextRemindAt) : nextWholeHour()
  )
  const [type, setType] = React.useState<ReminderType>(
    reminder?.type ?? "WATERING"
  )
  const [date, setDate] = React.useState(initial.date)
  const [time, setTime] = React.useState(initial.time)
  const [note, setNote] = React.useState(reminder?.note ?? "")
  const [errors, setErrors] = React.useState<
    Partial<Record<ReminderField, string>>
  >({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  function reset() {
    const next = nextWholeHour()
    setType("WATERING")
    setDate(next.date)
    setTime(next.time)
    setNote("")
    setErrors({})
    setFormError(null)
  }

  async function save(e?: React.FormEvent) {
    e?.preventDefault()
    const found: Partial<Record<ReminderField, string>> = {}
    const at = date && time ? new Date(`${date}T${time}:00`) : null
    if (!date) found.date = T.REMIND_AT_REQUIRED
    else if (!time) found.time = T.REMIND_AT_REQUIRED
    else if (!at || Number.isNaN(at.getTime()))
      found.time = T.REMIND_AT_REQUIRED
    else if (at.getTime() <= Date.now()) found.time = T.REMIND_AT_PAST
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length > 0 || !at) {
      if (found.date) document.getElementById("reminder-date")?.focus()
      else if (found.time) document.getElementById("reminder-time")?.focus()
      return
    }

    setSaving(true)
    try {
      const body = { type, remindAt: at.toISOString(), note }
      if (reminder) {
        await plantsApi.updateReminder(plantId, reminder.id, body)
        notify(T.REMINDER_UPDATED, { tone: "success" })
      } else {
        await plantsApi.createReminder(plantId, body)
        notify(T.REMINDER_SET, { tone: "success" })
        reset()
      }
      onSaved()
      onOpenChange(false)
    } catch (e) {
      const byField = fieldErrors(e)
      setErrors({
        type: byField.type,
        time: byField.remindAt,
        note: byField.note,
      })
      if (Object.keys(byField).length === 0) setFormError(messageOf(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={reminder ? T.EDIT_REMINDER : T.REMIND_ME}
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
        <SelectField
        id="reminder-type"
        label={T.REMINDER_TYPE}
        value={type}
        options={USER_REMINDER_TYPES.map((value) => ({
          value,
          label: typeLabel[value],
        }))}
        onChange={(value) => {
          setType(value as ReminderType)
          setErrors((x) => ({ ...x, type: undefined }))
        }}
        error={errors.type}
      />
      {/* Ngày và giờ cạnh nhau, cách 8 (như khoảng ngày, DS 7.2); sheet mobile xếp dọc. */}
      <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 sm:gap-2">
        <DateTextField
          id="reminder-date"
          label={T.REMINDER_DATE}
          value={date}
          min={todayInput()}
          max={maxDateInput()}
          error={errors.date}
          onValueChange={(value) => {
            setDate(value)
            setErrors((x) => ({ ...x, date: undefined, time: undefined }))
          }}
        />
        <TimeTextField
          id="reminder-time"
          label={T.REMINDER_TIME}
          value={time}
          error={errors.time}
          onValueChange={(value) => {
            setTime(value)
            setErrors((x) => ({ ...x, time: undefined }))
          }}
        />
      </div>
      <TextareaField
        id="reminder-note"
        label={T.REMINDER_NOTE}
        rows={3}
        maxLength={500}
        value={note}
        placeholder={T.REMINDER_NOTE_PLACEHOLDER}
        error={errors.note}
        onChange={(e) => {
          setNote(e.target.value)
          setErrors((x) => ({ ...x, note: undefined }))
        }}
      />
        <FormError message={formError} />
      </form>
    </Sheet>
  )
}

/**
 * H5 "Gợi ý lịch nhắc" tưới, bón (BR-18; diagnosis BR-27; v4 Figma O6): mặc định chọn hết; người dùng xác
 * nhận thì mới tạo (OQ-15). Lượt bệnh được áp vào cây (OQ-120): thêm dòng chỉ xem "Kiểm tra lại cây
 * sau {n} ngày" (hệ thống đã tự tạo, BR-20) ở đầu và lưu ý chăm sóc khi cây bệnh ở cuối. Không còn
 * gợi ý tưới, bón (A1, D1) thì chỉ có nút "Đã hiểu".
 */
export function SuggestionsSheet({
  plantId,
  suggestions,
  recheck = null,
  open,
  onOpenChange,
  onCreated,
}: {
  plantId: number
  suggestions: ReminderSuggestion[]
  recheck?: DefaultRecheck | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated?: () => void
}) {
  const T = useText(PLANTS_TEXT)
  const [chosen, setChosen] = React.useState<Set<ReminderSuggestion["type"]>>(
    () => new Set(suggestions.map((s) => s.type))
  )
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function save() {
    setSaving(true)
    setError(null)
    try {
      await plantsApi.createSuggested(plantId, [...chosen])
      notify(T.REMINDERS_CREATED, { tone: "success" })
      onCreated?.()
      onOpenChange(false)
    } catch (e) {
      setError(messageOf(e))
    } finally {
      setSaving(false)
    }
  }

  const choosable = suggestions.length > 0

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={choosable ? T.SUGGEST_TITLE : T.RECHECK_TITLE}
      busy={saving}
      footer={
        choosable ? (
          <>
            <Button
              variant="secondary-gray"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              {T.SKIP}
            </Button>
            <Button
              disabled={chosen.size === 0}
              loading={saving}
              onClick={save}
            >
              {T.CREATE_REMINDERS}
            </Button>
          </>
        ) : (
          <Button onClick={() => onOpenChange(false)}>{T.GOT_IT}</Button>
        )
      }
    >
      {/*
       * Mỗi gợi ý là checkbox 16, nhãn bên phải cách 8, cả nhãn bấm được (DS 7.3). Lịch kiểm tra
       * lại đã có sẵn nên không là checkbox: icon 16 cùng cột với checkbox, dòng phụ ghi mốc.
       */}
      <ul className="m-0 grid list-none gap-3 p-0">
        {recheck && (
          <li
            className="flex items-start gap-2"
            data-testid="suggestion-recheck"
          >
            <CalendarClock
              aria-hidden
              className="mt-px size-4 shrink-0 text-icon-brand"
            />
            {/* Cỡ chữ như nhãn checkbox bên dưới (`Label` dùng `type-footnote`). */}
            <div className="grid gap-0.5">
              <span className="type-footnote text-fg">
                {T.SUGGEST_RECHECK(recheck.days)}
              </span>
              <span className="type-footnote text-fg-subtle">
                {T.RECHECK_PLACED(formatDiagnosisTime(recheck.remindAt))}
              </span>
            </div>
          </li>
        )}
        {suggestions.map((s) => (
          <li key={s.type}>
            <Label className="flex cursor-pointer items-center gap-2 type-body font-normal text-fg">
              <Checkbox
                checked={chosen.has(s.type)}
                onCheckedChange={() =>
                  setChosen((prev) => {
                    const next = new Set(prev)
                    if (next.has(s.type)) next.delete(s.type)
                    else next.add(s.type)
                    return next
                  })
                }
              />
              {T.SUGGEST[s.type](s.days)}
            </Label>
          </li>
        ))}
      </ul>
      {recheck && (
        <Alert tone="info" title={T.DISEASE_CARE_TITLE} className="mt-4">
          {T.DISEASE_CARE}
        </Alert>
      )}
      <FormError message={error} />
    </Sheet>
  )
}

/**
 * Các câu hỏi sau khi gắn lượt vào cây hoặc tạo cây (design_system/screens/my_plants.md): H6 "Cây đã
 * khỏi bệnh?" trước, rồi H5 "Gợi ý lịch nhắc". Gắn `key` mới cho mỗi lần lưu.
 */
export function PlantFollowUps({
  link,
  onDone,
}: {
  link: Pick<
    PlantLink,
    "plant" | "suggestRecovered" | "recheck" | "suggestions"
  >
  onDone?: () => void
}) {
  /** H5 mở khi có gợi ý tưới, bón hoặc lịch kiểm tra lại vừa đặt (OQ-120). */
  const hasSheet = link.suggestions.length > 0 || link.recheck !== null
  const [step, setStep] = React.useState<"recovered" | "suggestions" | "done">(
    () =>
      link.suggestRecovered ? "recovered" : hasSheet ? "suggestions" : "done"
  )

  function next(from: "recovered" | "suggestions") {
    if (from === "recovered" && hasSheet) {
      setStep("suggestions")
    } else {
      setStep("done")
      onDone?.()
    }
  }

  return (
    <>
      {step === "recovered" && (
        <RecoveredDialog
          plant={link.plant}
          open
          onOpenChange={(open) => {
            if (!open) next("recovered")
          }}
        />
      )}
      {step === "suggestions" && (
        <SuggestionsSheet
          plantId={link.plant.id}
          suggestions={link.suggestions}
          recheck={link.recheck}
          open
          onOpenChange={(open) => {
            if (!open) next("suggestions")
          }}
        />
      )}
    </>
  )
}
