import {
  BookOpen,
  Camera,
  FolderTree,
  History,
  House,
  LayoutDashboard,
  Sprout,
  Tags,
  Users,
  type LucideIcon,
} from "lucide-react"

import { CATALOG_TEXT } from "@/lib/catalog/text"
import { rangeSearchParams, type DashboardRange } from "@/lib/dashboard/range"
import type { DashboardDiagnosesFilter } from "@/lib/types/dashboard"

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  /** true: chỉ đánh dấu đang chọn khi trùng đường dẫn tuyệt đối. */
  exact?: boolean
  /** Tiền tố đường dẫn khác cũng tính là đang chọn (vd trang thêm/sửa của mục). */
  match?: readonly string[]
}

/** Nhóm mục của sidebar (DS2-02, DS2-12). Nhóm không có nhãn thì không hiện tiêu đề nhóm. */
export interface NavGroup {
  label?: string
  items: NavItem[]
}

export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  profile: "/profile",
  library: "/library",
  diagnose: "/diagnose",
  history: "/history",
  plants: "/plants",
  notifications: "/notifications",
  adminHome: "/admin",
  /** S2 Chi tiết chỉ số của dashboard (design_system/screens/dashboard.md). */
  adminDiagnoses: "/admin/diagnoses",
  /** S1 Danh mục bệnh (design_system/screens/catalog.md). */
  catalog: "/admin/catalog",
  catalogCrops: "/admin/catalog/crops",
  catalogLabels: "/admin/catalog/labels",
} as const

/** Điều hướng khu người dùng: trang chủ + 4 UC (UC02–UC05). Sidebar (≥ 768) và dock mobile. */
export const USER_NAV: NavItem[] = [
  { href: ROUTES.home, label: "Trang chủ", icon: House, exact: true },
  { href: ROUTES.diagnose, label: "Chẩn đoán", icon: Camera },
  { href: ROUTES.history, label: "Lịch sử tra cứu", icon: History },
  { href: ROUTES.plants, label: "Cây trồng của tôi", icon: Sprout },
  { href: ROUTES.library, label: "Bệnh cây hay gặp", icon: BookOpen },
]

/**
 * Điều hướng khu quản trị (DS2-12, chốt 26/11): "Dashboard" và nhóm "Danh mục" gồm ba phần
 * của UC06. Lối sang khu người dùng nằm ở cuối sidebar (`AREA_SWITCH`), không nằm trong menu.
 */
export const ADMIN_NAV: NavGroup[] = [
  {
    items: [
      {
        href: ROUTES.adminHome,
        label: "Dashboard",
        icon: LayoutDashboard,
        exact: true,
        match: [ROUTES.adminDiagnoses],
      },
    ],
  },
  {
    label: "Danh mục",
    items: [
      {
        href: ROUTES.catalog,
        label: CATALOG_TEXT.DISEASES,
        icon: FolderTree,
        exact: true,
        match: [`${ROUTES.catalog}/diseases`],
      },
      { href: ROUTES.catalogCrops, label: CATALOG_TEXT.CROPS, icon: Sprout },
      { href: ROUTES.catalogLabels, label: CATALOG_TEXT.LABELS, icon: Tags },
    ],
  },
]

/** Lối chuyển giữa hai khu cho ADMIN (OQ-22), đặt ở cuối sidebar và thanh trên mobile. */
export const AREA_SWITCH = {
  toAdmin: {
    href: ROUTES.adminHome,
    label: "Khu quản trị",
    icon: LayoutDashboard,
  },
  toUser: { href: ROUTES.home, label: "Khu người dùng", icon: Users },
} as const satisfies Record<string, Omit<NavItem, "exact" | "match">>

/** S2 Thêm bệnh; `classCode` chọn sẵn mã lớp khi đi từ S6 "Nhãn mô hình". */
export function diseaseNewHref(classCode?: string): string {
  const base = `${ROUTES.catalog}/diseases/new`
  return classCode ? `${base}?classCode=${encodeURIComponent(classCode)}` : base
}

/** S2 Sửa bệnh (query string thay cho `[id]`, fe-coding-rules mục 3). */
export function diseaseEditHref(id: number): string {
  return `${ROUTES.catalog}/diseases/edit?id=${id}`
}

export function cropNewHref(): string {
  return `${ROUTES.catalogCrops}/new`
}

export function cropEditHref(id: number): string {
  return `${ROUTES.catalogCrops}/edit?id=${id}`
}

/** "Xem tất cả" kèm bộ lọc trên URL, để quay lại vẫn giữ bộ lọc (design_system/screens/disease_library.md S2). */
export function libraryHref(filter: {
  cropId?: number | null
  q?: string
}): string {
  const params = new URLSearchParams()
  if (filter.cropId) params.set("crop", String(filter.cropId))
  if (filter.q) params.set("q", filter.q)
  const query = params.toString()
  return query ? `${ROUTES.library}?${query}` : ROUTES.library
}

/** Trang chi tiết bệnh dùng query string thay cho `[id]` (fe-coding-rules mục 3). */
export function diseaseDetailHref(id: number): string {
  return `${ROUTES.library}/detail?id=${id}`
}

/** Đọc id dương từ query string (`?id=`, `?crop=`). Sai định dạng thì trả null. */
export function parsePositiveId(value: string | null): number | null {
  if (!value || !/^\d{1,15}$/.test(value)) return null
  const id = Number(value)
  return id > 0 ? id : null
}

/** Mở chẩn đoán, chọn sẵn loại cây khi biết (OQ-05: chọn loại cây là bắt buộc). */
export function diagnoseHref(cropId?: number): string {
  return cropId ? `${ROUTES.diagnose}?cropId=${cropId}` : ROUTES.diagnose
}

/** Chẩn đoán từ hồ sơ cây (BR-24): loại cây khoá theo cây, kết quả tự gắn vào cây. */
export function diagnosePlantHref(plantId: number): string {
  return `${ROUTES.diagnose}?plantId=${plantId}`
}

/** Chi tiết, sửa, thêm cây (query string thay cho `[id]`, fe-coding-rules mục 3). */
export function plantDetailHref(id: number): string {
  return `${ROUTES.plants}/detail?id=${id}`
}

export function plantEditHref(id: number): string {
  return `${ROUTES.plants}/edit?id=${id}`
}

/** Thêm cây; `diagnosisId` thì tạo cây từ kết quả chẩn đoán (A2). */
export function plantNewHref(diagnosisId?: number): string {
  return diagnosisId
    ? `${ROUTES.plants}/new?diagnosisId=${diagnosisId}`
    : `${ROUTES.plants}/new`
}

/** Màn kết quả chẩn đoán, query string thay cho `[id]` (fe-coding-rules mục 3). */
export function diagnosisResultHref(id: number): string {
  return `${ROUTES.diagnose}/result?id=${id}`
}

/**
 * Lịch sử tra cứu kèm bộ lọc trên URL, để quay lại từ chi tiết vẫn giữ bộ lọc
 * (design_system/screens/history.md S1): `?q=&crop=&result=&from=&to=`.
 */
export function historyHref(filter: {
  q?: string
  cropId?: number | null
  resultType?: string | null
  fromDate?: string | null
  toDate?: string | null
}): string {
  const params = new URLSearchParams()
  if (filter.q) params.set("q", filter.q)
  if (filter.cropId) params.set("crop", String(filter.cropId))
  if (filter.resultType) params.set("result", filter.resultType)
  if (filter.fromDate) params.set("from", filter.fromDate)
  if (filter.toDate) params.set("to", filter.toDate)
  const query = params.toString()
  return query ? `${ROUTES.history}?${query}` : ROUTES.history
}

/** Dashboard với khoảng thời gian trên URL, để quay lại từ S2 vẫn giữ khoảng (S1). */
export function dashboardHref(range: DashboardRange): string {
  const query = rangeSearchParams(range).toString()
  return query ? `${ROUTES.adminHome}?${query}` : ROUTES.adminHome
}

/** S2 Chi tiết chỉ số: khoảng thời gian và bộ lọc trên URL (`&result=&crop=&disease=&page=`). */
export function dashboardDiagnosesHref(
  range: DashboardRange,
  filter: Partial<DashboardDiagnosesFilter> & { page?: number } = {}
): string {
  const params = rangeSearchParams(range)
  if (filter.resultType) params.set("result", filter.resultType)
  if (filter.cropId) params.set("crop", String(filter.cropId))
  if (filter.diseaseId) params.set("disease", String(filter.diseaseId))
  if (filter.page && filter.page > 1) params.set("page", String(filter.page))
  const query = params.toString()
  return query ? `${ROUTES.adminDiagnoses}?${query}` : ROUTES.adminDiagnoses
}

/** Chi tiết một lần tra cứu (fe-coding-rules mục 3). */
export function historyDetailHref(id: number): string {
  return `${ROUTES.history}/detail?id=${id}`
}

function matchesPrefix(prefix: string, pathname: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

export function isNavActive(item: NavItem, pathname: string): boolean {
  if (item.match?.some((prefix) => matchesPrefix(prefix, pathname))) return true
  if (item.exact) return pathname === item.href
  return matchesPrefix(item.href, pathname)
}
