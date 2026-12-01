/** Kiểu dữ liệu của feature `dashboard`, theo docs/dashboard/api_dashboard.md (S1, S2). */
import type { ResultType } from "./diagnosis"

export interface DashboardCropRef {
  id: number
  code: string
  name: string
}

/** S1. GET /admin/dashboard. */
export interface DashboardOverview {
  range: { from: string; to: string; previousFrom: string; tz: string }
  users: {
    newUsers: {
      current: number
      previous: number
      /** `null` khi kỳ trước bằng 0. */
      changePercent: number | null
    }
    activeUsers: number
  }
  diagnoses: {
    total: number
    /** Đủ mọi ngày của khoảng (`yyyy-MM-dd`), tăng dần. */
    daily: { date: string; count: number }[]
    byResult: Record<ResultType, number>
    byCrop: { crop: DashboardCropRef; count: number }[]
    topDiseases: {
      disease: { id: number; name: string }
      crop: DashboardCropRef
      count: number
    }[]
  }
  model: {
    avgConfidence: number | null
    uncertainRate: number | null
    avgResponseMs: number | null
    modelVersion: string | null
  }
  content: {
    publishedTotal: number
    publishedByCrop: { crop: DashboardCropRef; count: number }[]
  }
}

/** Một lượt ở S2 (BR-03, OQ-64). */
export interface DashboardDiagnosisItem {
  id: number
  createdAt: string
  resultType: ResultType
  probability: number
  crop: DashboardCropRef
  topLabel: {
    labelType: "DISEASE" | "HEALTHY"
    disease: { id: number; name: string } | null
  }
  /** Ảnh đã chỉnh; `null` khi người dùng đã xoá lượt. */
  imageUrl: string | null
  deleted: boolean
}

/** Bộ lọc của S2 (ngoài khoảng thời gian). */
export interface DashboardDiagnosesFilter {
  resultType: ResultType | null
  cropId: number | null
  diseaseId: number | null
}
