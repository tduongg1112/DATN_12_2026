import type {
  ManualStatus,
  NewReminder,
  PlantCard,
  PlantDetail,
  PlantFormValues,
  PlantLogView,
  ReminderSuggestion,
  ReminderView,
} from "@/lib/types/plants"

import { api } from "./client"
import type { Paginated } from "./types"

function imageName(name: string, blob: Blob): string {
  return `${name}.${blob.type === "image/png" ? "png" : "jpg"}`
}

/**
 * Form thêm, sửa cây (P2, P4, A2). `forUpdate`: gửi chuỗi rỗng để xoá ngày trồng, ghi chú;
 * khi thêm thì bỏ qua trường trống.
 */
export function plantFormData(
  values: PlantFormValues,
  forUpdate = false
): FormData {
  const form = new FormData()
  form.append("name", values.name.trim())
  if (values.cropId !== null) form.append("cropId", String(values.cropId))
  for (const key of ["plantedDate", "note"] as const) {
    const value = values[key].trim()
    if (value || forUpdate) form.append(key, value)
  }
  if (values.avatar) {
    form.append("avatar", values.avatar, imageName("avatar", values.avatar))
  }
  return form
}

/** Ghi chú chăm sóc (P7, P8): nội dung, ngày thực hiện, ảnh mới tuỳ chọn. */
function noteFormData(note: {
  content: string
  actionDate: string
  image: Blob | null
  removeImage?: boolean
}): FormData {
  const form = new FormData()
  form.append("content", note.content.trim())
  if (note.actionDate) form.append("actionDate", note.actionDate)
  if (note.image)
    form.append("image", note.image, imageName("note", note.image))
  else if (note.removeImage) form.append("removeImage", "true")
  return form
}

/** Lời gọi API của feature `my_plants` (docs/my_plants/api_my_plants.md P1 → P9, R1 → R4). */
export const plantsApi = {
  /** P1. 10 cây mỗi trang (OQ-45). */
  list: (page: { page: number; pageSize: number }, signal?: AbortSignal) =>
    api.get<Paginated<PlantCard>>("/plants", { query: page, signal }),

  /** P2. */
  create: (values: PlantFormValues) =>
    api.post<{ plant: PlantDetail; suggestions: ReminderSuggestion[] }>(
      "/plants",
      plantFormData(values)
    ),

  /** P3. */
  get: (id: number, signal?: AbortSignal) =>
    api.get<PlantDetail>(`/plants/${id}`, { signal }),

  /** P4. */
  update: (id: number, values: PlantFormValues) =>
    api.patch<PlantDetail>(`/plants/${id}`, plantFormData(values, true)),

  /** P5. */
  remove: (id: number) => api.delete<void>(`/plants/${id}`),

  /** P6 (OQ-47). */
  changeStatus: (id: number, status: ManualStatus) =>
    api.post<PlantDetail>(`/plants/${id}/status`, { status }),

  /** R1: "Đặt lịch nhắc" vào ngày giờ chọn, kèm loại và ghi chú (BR-14, OQ-83). */
  createReminder: (id: number, reminder: NewReminder) =>
    api.post<ReminderView>(`/plants/${id}/reminders`, reminder),

  /** R3: sửa lịch nhắc đang bật, gửi lại cả form (BR-14a, OQ-117). */
  updateReminder: (id: number, reminderId: number, reminder: NewReminder) =>
    api.patch<ReminderView>(`/plants/${id}/reminders/${reminderId}`, reminder),

  /** R4: xoá lịch nhắc (BR-14a, OQ-117). */
  removeReminder: (id: number, reminderId: number) =>
    api.delete<void>(`/plants/${id}/reminders/${reminderId}`),

  /** R2: tạo các nhắc gợi ý đã chọn; backend tính lại, không tạo trùng (BR-16). */
  createSuggested: (id: number, types: ReminderSuggestion["type"][]) =>
    api.post<ReminderView[]>(`/plants/${id}/reminders/suggested`, { types }),

  /** P7. */
  addLog: (
    id: number,
    note: { content: string; actionDate: string; image: Blob | null }
  ) => api.post<PlantLogView>(`/plants/${id}/logs`, noteFormData(note)),

  /** P8: sửa ghi chú chăm sóc; ảnh mới thay ảnh cũ, `removeImage` bỏ ảnh (BR-09a, OQ-117). */
  updateLog: (
    id: number,
    logId: number,
    note: {
      content: string
      actionDate: string
      image: Blob | null
      removeImage: boolean
    }
  ) =>
    api.patch<PlantLogView>(`/plants/${id}/logs/${logId}`, noteFormData(note)),

  /** P9: xoá ghi chú chăm sóc và ảnh kèm theo (BR-09a, OQ-117). */
  removeLog: (id: number, logId: number) =>
    api.delete<void>(`/plants/${id}/logs/${logId}`),
}
