import type {
  DashboardDiagnosesFilter,
  DashboardDiagnosisItem,
  DashboardOverview,
} from "@/lib/types/dashboard"

import { api } from "./client"
import type { Paginated } from "./types"

/** Khoảng `[from, to)` dạng ISO, do giao diện tính theo giờ máy (OQ-61). */
export interface DashboardRangeQuery {
  from: string
  to: string
}

/** Lời gọi API của feature `dashboard` (docs/dashboard/api_dashboard.md). Chỉ ADMIN. */
export const dashboardApi = {
  /** S1: mọi chỉ số; `tz` để chia số lượt theo ngày đúng giờ máy. */
  overview: (range: DashboardRangeQuery, tz: string, signal?: AbortSignal) =>
    api.get<DashboardOverview>("/admin/dashboard", {
      query: { from: range.from, to: range.to, tz },
      signal,
    }),

  /** S2: chi tiết chỉ số; gửi kèm `tz` để kiểm biên "không sau hôm nay" (OQ-106). */
  diagnoses: (
    range: DashboardRangeQuery,
    filter: DashboardDiagnosesFilter,
    page: { page: number; pageSize: number },
    tz: string,
    signal?: AbortSignal
  ) =>
    api.get<Paginated<DashboardDiagnosisItem>>("/admin/dashboard/diagnoses", {
      query: {
        from: range.from,
        to: range.to,
        tz,
        resultType: filter.resultType ?? undefined,
        cropId: filter.cropId ?? undefined,
        diseaseId: filter.diseaseId ?? undefined,
        page: page.page,
        pageSize: page.pageSize,
      },
      signal,
    }),
}
