"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, Pencil, Plus } from "lucide-react"

import { FilterChipSelect } from "@/components/ds/filter-chip"
import { IconButton } from "@/components/ds/icon-button"
import { PageHeader } from "@/components/ds/page-header"
import { Pagination } from "@/components/ds/pagination"
import { PublishStatusTag } from "@/components/ds/publish-status"
import { SearchField } from "@/components/ds/search-field"
import { Segmented, type SegmentOption } from "@/components/ds/segmented"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { Tag } from "@/components/ds/status-tag"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  defineTableColumns,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableColumnHeads,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { catalogApi } from "@/lib/api/catalog"
import {
  CATALOG_PAGE_SIZE,
  CATALOG_TEXT,
  PUBLISH_STATUS_DISPLAY,
  formatDate,
  type CatalogText,
} from "@/lib/catalog/text"
import { UI_TEXT, useDocumentTitle, useText, type Localized } from "@/lib/i18n"
import {
  diseaseEditHref,
  diseaseNewHref,
  parsePositiveId,
  ROUTES,
} from "@/lib/navigation"
import type { AdminDiseaseItem, PublishStatus } from "@/lib/types/catalog"
import { cn } from "@/lib/utils"

import {
  CardBodyFooter,
  CardList,
  CardListSkeleton,
  FILTER_BAR_CLASS,
  LINK_ROW_CLASS,
  LIST_ITEM_CLASS,
  RowsSkeleton,
  STRETCHED_LINK,
  TABLE_CARD_CLASS,
  TABLE_HEAD_CLASS,
} from "./list-parts"

const SEARCH_DEBOUNCE_MS = 300
/** `Segmented` không nhận `null`: "Tất cả" dùng giá trị riêng. */
const ALL = "ALL"
type StatusOption = PublishStatus | typeof ALL
const STATUSES = ["DRAFT", "PUBLISHED", "HIDDEN"] as const

/**
 * Cột bảng S1 (DS 7.10 bản 2.1, DS2-27; review v2.1 mục 5.7): khai báo căn một lần cho tiêu đề
 * và ô. Tên, mã lớp, ngày trái; trạng thái, "Nổi bật" giữa; thao tác phải, tiêu đề ẩn.
 */
const diseaseColumns = (T: CatalogText) =>
  defineTableColumns([
    { key: "name", header: T.COL_NAME, align: "left" },
    { key: "classCode", header: T.COL_CLASS, align: "left" },
    { key: "status", header: T.COL_STATUS, align: "center" },
    { key: "featured", header: T.COL_FEATURED, align: "center" },
    { key: "updated", header: T.COL_UPDATED, align: "left" },
    {
      key: "actions",
      header: T.COL_ACTIONS,
      align: "right",
      srOnlyHeader: true,
    },
  ])
/** Tiêu đề cột theo ngôn ngữ; căn cột giống nhau ở mọi bản. */
const COLUMNS: Localized<ReturnType<typeof diseaseColumns>> = {
  vi: diseaseColumns(CATALOG_TEXT.vi),
  en: diseaseColumns(CATALOG_TEXT.en),
}
const COL = COLUMNS.vi.byKey

/**
 * S1 Danh mục bệnh (US-01, US-05; BR-01, 08; design_system/screens/catalog.md, khuôn Danh
 * sách; v4 Figma D3, MA2): page header (nút chính "Thêm bệnh") + từ 1024 thanh lọc kính (tìm theo
 * tên, lọc loại cây DS2-19, lọc trạng thái) rồi thẻ bảng bo 28 (bảng và phân trang 20 bệnh,
 * OQ-60); dưới 1024 hàng lọc, các thẻ bệnh và phân trang nằm thẳng trên nền trang. Nút "Ẩn" /
 * "Hiện" theo từng dòng (C4 3c). Trang tự vẽ page header vì nút "Thêm bệnh" ẩn khi danh mục rỗng.
 */
function catalogHref(filter: {
  q?: string
  cropId?: number | null
  status?: PublishStatus | null
  page?: number
}): string {
  const params = new URLSearchParams()
  if (filter.q) params.set("q", filter.q)
  if (filter.cropId) params.set("crop", String(filter.cropId))
  if (filter.status) params.set("status", filter.status)
  if (filter.page && filter.page > 1) params.set("page", String(filter.page))
  const query = params.toString()
  return query ? `${ROUTES.catalog}?${query}` : ROUTES.catalog
}

export function DiseaseListView() {
  const T = useText(CATALOG_TEXT)
  const ui = useText(UI_TEXT)
  const publishStatus = useText(PUBLISH_STATUS_DISPLAY)
  const errorText = useText(CLIENT_ERRORS)
  const columns = useText(COLUMNS)
  const router = useRouter()
  const searchParams = useSearchParams()
  useDocumentTitle(T.DISEASES)
  const statusOptions: SegmentOption<StatusOption>[] = [
    { value: ALL, label: T.ALL },
    ...STATUSES.map((s) => ({ value: s, label: publishStatus[s].label })),
  ]
  const q = (searchParams.get("q") ?? "").trim().slice(0, 100)
  const cropId = parsePositiveId(searchParams.get("crop"))
  const rawStatus = searchParams.get("status")
  const status: PublishStatus | null = STATUSES.includes(
    rawStatus as PublishStatus
  )
    ? (rawStatus as PublishStatus)
    : null
  const page = parsePositiveId(searchParams.get("page")) ?? 1

  const [text, setText] = React.useState(q)
  const [pushedQ, setPushedQ] = React.useState<string | null>(null)
  const [seenQ, setSeenQ] = React.useState(q)
  if (q !== seenQ) {
    setSeenQ(q)
    setPushedQ(null)
    if (q !== pushedQ) setText(q)
  }

  const [busyId, setBusyId] = React.useState<number | null>(null)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const applyFilter = React.useCallback(
    (next: {
      q?: string
      cropId?: number | null
      status?: PublishStatus | null
      page?: number
    }) => {
      window.clearTimeout(timer.current)
      const nextQ = (next.q ?? q).trim().slice(0, 100)
      const nextCrop = next.cropId === undefined ? cropId : next.cropId
      const nextStatus = next.status === undefined ? status : next.status
      const nextPage = next.page ?? 1
      if (nextQ !== q) setPushedQ(nextQ)
      router.replace(
        catalogHref({
          q: nextQ,
          cropId: nextCrop,
          status: nextStatus,
          page: nextPage,
        }),
        { scroll: false }
      )
    },
    [router, q, cropId, status]
  )

  function clearFilters() {
    setText("")
    applyFilter({ q: "", cropId: null, status: null, page: 1 })
  }

  const crops = useApiRequest("admin-crops", (signal) =>
    catalogApi.crops(signal)
  )
  const filterKey = `${q}|${cropId ?? "all"}|${status ?? "all"}|${page}`
  const list = useApiRequest(`admin-diseases|${filterKey}`, (signal) =>
    catalogApi.diseases(
      { q, cropId, status, page, pageSize: CATALOG_PAGE_SIZE },
      signal
    )
  )

  function handleText(value: string) {
    setText(value)
    window.clearTimeout(timer.current)
    const apply = () => applyFilter({ q: value, page: 1 })
    if (value === "") apply()
    else timer.current = window.setTimeout(apply, SEARCH_DEBOUNCE_MS)
  }

  async function toggle(item: AdminDiseaseItem) {
    // OQ-109: cả Công khai lẫn Nháp đều ẩn được; chỉ Đang ẩn mới chuyển sang Công khai.
    const next = item.status === "HIDDEN" ? "PUBLISHED" : "HIDDEN"
    setBusyId(item.id)
    try {
      await catalogApi.setDiseaseStatus(item.id, next)
      notify(next === "HIDDEN" ? T.DISEASE_HIDDEN : T.DISEASE_SHOWN, {
        tone: "success",
      })
      list.reload()
    } catch (error) {
      notify(isApiError(error) ? error.message : errorText.INTERNAL_ERROR, {
        tone: "danger",
      })
    } finally {
      setBusyId(null)
    }
  }

  const filtered = q !== "" || cropId !== null || status !== null
  const data = list.data
  /** Danh mục chưa có bệnh nào (không lọc mà vẫn rỗng). */
  const catalogEmpty = !list.error && data?.total === 0 && !filtered

  // Một bộ điều khiển, vẽ ở hai chỗ: trong card bảng từ 1024 (D3), thẳng trên nền trang dưới
  // 1024 (MA2). State nằm ở đây nên hai chỗ luôn khớp; chỗ đang ẩn không vào cây trợ năng.
  const search = (
    <SearchField
      value={text}
      onChange={handleText}
      label={T.SEARCH}
      clearLabel={T.CLEAR_SEARCH}
      maxLength={100}
      className="md:flex-none"
    />
  )
  const cropFilter =
    crops.data || crops.error ? (
      <FilterChipSelect<number>
        label={T.CROP_FILTER}
        allLabel={T.ALL}
        placeholder={T.CHOOSE_CROP}
        options={(crops.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
        value={cropId}
        onChange={(id) => applyFilter({ cropId: id, page: 1 })}
      />
    ) : (
      <Skeleton className="h-9 w-56 rounded-full" />
    )
  const statusFilter = (className: string) => (
    <Segmented<StatusOption>
      label={T.STATUS_FILTER}
      options={statusOptions}
      value={status ?? ALL}
      onChange={(s) =>
        applyFilter({ status: s === ALL ? null : s, page: 1 })
      }
      className={className}
    />
  )

  /** Phần dưới thanh lọc: `table` trong thẻ bảng (từ 1024), `cards` trên nền trang (dưới 1024). */
  let table: React.ReactNode
  let cards: React.ReactNode
  if (list.error) {
    const state = (
      <ErrorState message={list.error.message} onRetry={list.reload} />
    )
    table = <div className="p-(--space-card)">{state}</div>
    // `ErrorState` tự là một card.
    cards = state
  } else if (!data) {
    table = <RowsSkeleton variant="meta" />
    cards = <CardListSkeleton until="lg" />
  } else if (data.total === 0) {
    const state = (
      <EmptyState
        size="sm"
        illustration="search-empty"
        message={T.NO_MATCH}
        action={
          filtered
            ? { label: ui.CLEAR_FILTERS, onClick: clearFilters }
            : undefined
        }
      />
    )
    table = state
    cards = <Card>{state}</Card>
  } else {
    const from = (data.page - 1) * data.pageSize + 1
    const to = from + data.items.length - 1
    const rowProps = (item: AdminDiseaseItem) => ({
      item,
      busy: busyId === item.id,
      onToggle: () => void toggle(item),
    })
    const pagination =
      data.total > data.pageSize ? (
        <Pagination
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          onChange={(nextPage) => applyFilter({ page: nextPage })}
          summary={T.SHOWING(from, to, data.total)}
          labels={{
            nav: T.PAGINATION,
            prev: T.PREV_PAGE,
            next: T.NEXT_PAGE,
          }}
        />
      ) : null
    table = (
      <>
        <div aria-busy={list.loading}>
          <Table framed={false}>
            <TableCaption>{T.DISEASES}</TableCaption>
            <TableHeader className={TABLE_HEAD_CLASS}>
              <TableColumnHeads columns={columns.list} />
            </TableHeader>
            <TableBody>
              {data.items.map((item) => (
                <DiseaseRow key={item.id} {...rowProps(item)} />
              ))}
            </TableBody>
          </Table>
        </div>
        {pagination && <CardBodyFooter>{pagination}</CardBodyFooter>}
      </>
    )
    cards = (
      <>
        <CardList until="lg" busy={list.loading}>
          {data.items.map((item) => (
            <DiseaseListItem key={item.id} {...rowProps(item)} />
          ))}
        </CardList>
        {/* Phân trang trên nền trang: nút trang trắng nhờ `data-on="canvas"` (MA2). */}
        {pagination && <div data-on="canvas">{pagination}</div>}
      </>
    )
  }

  return (
    <>
      {/* Mô tả "{total} bệnh" theo bộ lọc hiện tại (như `history`, P9): chỉ khi đã tải và có bệnh. */}
      <PageHeader
        title={T.DISEASES}
        description={
          data && data.total > 0 ? T.TOTAL_DISEASES(data.total) : undefined
        }
        actions={
          catalogEmpty ? undefined : (
            // Dưới 768 nút chính rộng hết hàng (v4 MA2).
            <Button
              className="max-md:w-full"
              nativeButton={false}
              render={<Link href={diseaseNewHref()} />}
            >
              <Plus aria-hidden />
              {T.ADD_DISEASE}
            </Button>
          )
        }
      />
      {catalogEmpty ? (
        <Card>
          <EmptyState
            illustration="library-empty"
            message={T.NO_DISEASES}
            action={{ label: T.ADD_DISEASE, href: diseaseNewHref() }}
          />
        </Card>
      ) : (
        <>
          {/* Từ 1024 (D3): thanh lọc kính rồi thẻ bảng, cách nhau 24. */}
          <div className="grid grid-cols-1 gap-6 max-lg:hidden">
            <div data-on="canvas" className={FILTER_BAR_CLASS}>
              {search}
              {cropFilter}
              {statusFilter("ml-auto")}
            </div>
            <Card className={TABLE_CARD_CLASS}>{table}</Card>
          </div>
          {/* `grid-cols-1`: segmented, hàng chip không được nới rộng trang ở 360. */}
          <div className="grid grid-cols-1 gap-5 md:gap-6 lg:hidden">
            <div
              data-on="canvas"
              className="flex min-w-0 flex-col gap-3 md:flex-row md:flex-wrap md:items-center"
            >
              {search}
              {statusFilter(
                "max-md:w-full max-md:[&>button]:flex-1 max-md:[&>button]:justify-center"
              )}
              {cropFilter}
            </div>
            {cards}
          </div>
        </>
      )}
    </>
  )
}

interface DiseaseItemProps {
  item: AdminDiseaseItem
  busy: boolean
  onToggle: () => void
}

/**
 * "Ẩn" / "Hiện" (bệnh "Nháp" công khai ở S2) và "Chỉnh sửa" (DS 7.10 cột hành động). Trong bảng
 * là nút Text; trên thẻ dưới 1024 là nút tròn Secondary Gray (MA2), cỡ 44 dưới 768.
 */
function RowActions({
  item,
  busy,
  onToggle,
  inCard = false,
}: DiseaseItemProps & { inCard?: boolean }) {
  const T = useText(CATALOG_TEXT)
  const variant = inCard ? "secondary-gray" : undefined
  return (
    <div className="relative z-10 flex justify-end gap-2">
      <IconButton
        variant={variant}
        label={
          item.status === "HIDDEN"
            ? T.SHOW_NAMED(item.name)
            : T.HIDE_NAMED(item.name)
        }
        loading={busy}
        onClick={onToggle}
      >
        {/* Đang gửi: spinner của nút thay icon. */}
        {busy ? null : item.status === "HIDDEN" ? (
          <Eye aria-hidden />
        ) : (
          <EyeOff aria-hidden />
        )}
      </IconButton>
      <IconButton
        variant={variant}
        label={T.EDIT_NAMED(item.name)}
        href={diseaseEditHref(item.id)}
      >
        <Pencil aria-hidden />
      </IconButton>
    </div>
  )
}

function Featured({ featured }: { featured: boolean }) {
  const T = useText(CATALOG_TEXT)
  return featured ? (
    <Tag variant="highlight">{T.FEATURED}</Tag>
  ) : (
    <span className="text-fg-subtlest">—</span>
  )
}

/** Mã lớp `type-body-sm` (v4 D3: chữ thường, không còn mono); chưa gán thì "Chưa gán" mờ. */
function ClassCode({
  code,
  className,
}: {
  code: string | null
  className?: string
}) {
  const T = useText(CATALOG_TEXT)
  return code ? (
    <span title={code} className={cn("type-body-sm text-fg", className)}>
      {code}
    </span>
  ) : (
    <span className="type-body-sm text-fg-subtlest">{T.UNASSIGNED}</span>
  )
}

/**
 * Một bệnh trong bảng (từ 1024; v4 D3): cả dòng bấm được sang S2. Ô chính là tên `type-body
 * font-medium` + loại cây `type-body-sm` mờ; mã lớp cắt một dòng ở
 * 160 (1024–1279; tiêu đề cột v4 viết hoa rộng hơn), 240 (1280–1439) hoặc 320 (từ 1440, đủ mã
 * thật dài 39 ký tự) để bảng vừa thẻ khi sidebar mở; mã đầy đủ ở `title`, ở S2 và S6.
 * Ngày cập nhật là chữ số `type-num`.
 */
function DiseaseRow(props: DiseaseItemProps) {
  const { item } = props
  return (
    <TableRow clickable className={LINK_ROW_CLASS}>
      <TableCell align={COL.name.align} className="w-full max-w-0 min-w-48">
        <div className="grid min-w-0">
          <Link
            href={diseaseEditHref(item.id)}
            className={cn(
              "truncate type-body font-medium text-fg",
              STRETCHED_LINK
            )}
          >
            {item.name}
          </Link>
          <span className="truncate type-body-sm text-fg-subtlest">
            {item.crop.name}
          </span>
        </div>
      </TableCell>
      <TableCell align={COL.classCode.align} className="whitespace-nowrap">
        <ClassCode
          code={item.classCode}
          className="block max-w-40 truncate xl:max-w-60 min-[90rem]:max-w-80"
        />
      </TableCell>
      <TableCell align={COL.status.align} className="whitespace-nowrap">
        <PublishStatusTag status={item.status} />
      </TableCell>
      <TableCell align={COL.featured.align} className="whitespace-nowrap">
        <Featured featured={item.isFeatured} />
      </TableCell>
      <TableCell
        align={COL.updated.align}
        className="type-body-sm whitespace-nowrap text-fg-subtle type-num"
      >
        {formatDate(item.updatedAt)}
      </TableCell>
      {/* Nút thao tác cách mép thẻ 12: icon thẳng mép chữ 24 của bảng (D3). */}
      <TableCell
        align={COL.actions.align}
        className="w-px py-0 in-data-[area=admin]:last:pe-3"
      >
        <RowActions {...props} />
      </TableCell>
    </TableRow>
  )
}

/**
 * Một bệnh trong danh sách thẻ (dưới 1024; v4 MA2): tên `type-title` (xuống dòng khi dài) và
 * loại cây `type-body-sm` mờ bên trái, nút thao tác bên phải; dưới là mã lớp rộng hết thẻ
 * (ngắt được ở bất kỳ đâu); hàng cuối là tag trạng thái, tag "Nổi bật" và ngày cập nhật bên
 * phải. Mỗi thông tin một dòng, không nối bằng "·".
 */
function DiseaseListItem(props: DiseaseItemProps) {
  const T = useText(CATALOG_TEXT)
  const { item } = props
  return (
    <li
      className={cn(
        LIST_ITEM_CLASS,
        "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3"
      )}
    >
      <div className="grid min-w-0 grid-cols-1 gap-1">
        {/* Tên xuống dòng, không cắt "…": màn chạm không có `title`. */}
        <Link
          href={diseaseEditHref(item.id)}
          className={cn("type-title text-fg", STRETCHED_LINK)}
        >
          {item.name}
        </Link>
        <span className="type-body-sm text-fg-subtlest">{item.crop.name}</span>
      </div>
      <RowActions {...props} inCard />
      <div className="col-span-2 -mt-2 min-w-0">
        <ClassCode
          code={item.classCode}
          className="[overflow-wrap:anywhere] text-fg-subtle"
        />
      </div>
      <div className="col-span-2 flex min-w-0 items-center gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap gap-2">
          <PublishStatusTag status={item.status} />
          {item.isFeatured && <Tag variant="highlight">{T.FEATURED}</Tag>}
        </div>
        <span className="shrink-0 type-body-sm text-fg-subtlest type-num">
          {formatDate(item.updatedAt)}
        </span>
      </div>
    </li>
  )
}
