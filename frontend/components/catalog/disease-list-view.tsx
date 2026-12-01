"use client"

import * as React from "react"
import Link from "next/link"
import { Eye, EyeOff, Pencil } from "lucide-react"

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
import { useDocumentTitle, useText, type Localized } from "@/lib/i18n"
import { diseaseEditHref, diseaseNewHref } from "@/lib/navigation"
import type { AdminDiseaseItem, PublishStatus } from "@/lib/types/catalog"
import { cn } from "@/lib/utils"

import {
  CardBody,
  CardBodyFooter,
  CardList,
  LINK_ROW_CLASS,
  LIST_ITEM_CLASS,
  RowsSkeleton,
  STRETCHED_LINK,
  TOOLBAR_CLASS,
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
 * sách): page header + một card gồm toolbar (tìm theo tên, lọc loại cây DS2-19, lọc trạng
 * thái), bảng từ 1024 / danh sách thẻ dưới 1024, phân trang 20 bệnh (OQ-60). Nút "Ẩn" / "Hiện"
 * theo từng dòng (C4 3c). Trang tự vẽ page header vì nút "Thêm bệnh" ẩn khi danh mục rỗng.
 */
export function DiseaseListView() {
  const T = useText(CATALOG_TEXT)
  const publishStatus = useText(PUBLISH_STATUS_DISPLAY)
  const errorText = useText(CLIENT_ERRORS)
  const columns = useText(COLUMNS)
  useDocumentTitle(T.DISEASES)
  const statusOptions: SegmentOption<StatusOption>[] = [
    { value: ALL, label: T.ALL },
    ...STATUSES.map((s) => ({ value: s, label: publishStatus[s].label })),
  ]
  const [text, setText] = React.useState("")
  const [q, setQ] = React.useState("")
  const [cropId, setCropId] = React.useState<number | null>(null)
  const [status, setStatus] = React.useState<PublishStatus | null>(null)
  const [page, setPage] = React.useState(1)
  const [busyId, setBusyId] = React.useState<number | null>(null)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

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
    const apply = () => {
      setQ(value.trim())
      setPage(1)
    }
    if (value === "") apply()
    else timer.current = window.setTimeout(apply, SEARCH_DEBOUNCE_MS)
  }

  async function toggle(item: AdminDiseaseItem) {
    const next = item.status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED"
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

  let body: React.ReactNode
  if (list.error) {
    body = (
      <CardBody className="p-4 md:p-6">
        <ErrorState message={list.error.message} onRetry={list.reload} />
      </CardBody>
    )
  } else if (!data) {
    body = (
      <CardBody>
        <RowsSkeleton variant="meta" />
      </CardBody>
    )
  } else if (data.total === 0) {
    body = (
      <CardBody>
        <EmptyState
          size="sm"
          illustration="search-empty"
          message={T.NO_MATCH}
        />
      </CardBody>
    )
  } else {
    const from = (data.page - 1) * data.pageSize + 1
    const to = from + data.items.length - 1
    const rowProps = (item: AdminDiseaseItem) => ({
      item,
      busy: busyId === item.id,
      onToggle: () => void toggle(item),
    })
    body = (
      <CardBody>
        <div className="hidden lg:block" aria-busy={list.loading}>
          <Table framed={false}>
            <TableCaption>{T.DISEASES}</TableCaption>
            <TableHeader>
              <TableColumnHeads columns={columns.list} />
            </TableHeader>
            <TableBody>
              {data.items.map((item) => (
                <DiseaseRow key={item.id} {...rowProps(item)} />
              ))}
            </TableBody>
          </Table>
        </div>
        <CardList until="lg">
          {data.items.map((item) => (
            <DiseaseListItem key={item.id} {...rowProps(item)} />
          ))}
        </CardList>
        {data.total > data.pageSize && (
          <CardBodyFooter>
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onChange={setPage}
              summary={T.SHOWING(from, to, data.total)}
              labels={{
                nav: T.PAGINATION,
                prev: T.PREV_PAGE,
                next: T.NEXT_PAGE,
              }}
            />
          </CardBodyFooter>
        )}
      </CardBody>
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
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href={diseaseNewHref()} />}
            >
              {T.ADD_DISEASE}
            </Button>
          )
        }
      />
      <Card className="min-w-0 gap-0 p-0 md:p-0">
        {catalogEmpty ? (
          <EmptyState
            illustration="library-empty"
            message={T.NO_DISEASES}
            action={{ label: T.ADD_DISEASE, href: diseaseNewHref() }}
          />
        ) : (
          <>
            <div
              className={cn(
                "flex min-w-0 flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:gap-4",
                TOOLBAR_CLASS
              )}
            >
              <SearchField
                value={text}
                onChange={handleText}
                label={T.SEARCH}
                clearLabel={T.CLEAR_SEARCH}
                maxLength={100}
                className="md:flex-none"
              />
              {crops.data ? (
                <FilterChipSelect<number>
                  label={T.CROP_FILTER}
                  allLabel={T.ALL}
                  placeholder={T.CHOOSE_CROP}
                  options={crops.data.map((c) => ({
                    value: c.id,
                    label: c.name,
                  }))}
                  value={cropId}
                  onChange={(id) => {
                    setCropId(id)
                    setPage(1)
                  }}
                />
              ) : (
                <Skeleton className="h-8 w-56 rounded-full" />
              )}
              <Segmented<StatusOption>
                label={T.STATUS_FILTER}
                options={statusOptions}
                value={status ?? ALL}
                onChange={(s) => {
                  setStatus(s === ALL ? null : s)
                  setPage(1)
                }}
                className="md:ml-auto"
              />
            </div>
            {body}
          </>
        )}
      </Card>
    </>
  )
}

interface DiseaseItemProps {
  item: AdminDiseaseItem
  busy: boolean
  onToggle: () => void
}

/** "Ẩn" / "Hiện" (bệnh "Nháp" công khai ở S2) và "Chỉnh sửa" (DS 7.10 cột hành động). */
function RowActions({
  item,
  busy,
  onToggle,
  large = false,
}: DiseaseItemProps & {
  /** Danh sách thẻ dưới 1024: nút cỡ L (screens/catalog.md, DS 4.3). */
  large?: boolean
}) {
  const T = useText(CATALOG_TEXT)
  return (
    <div className="relative z-10 flex justify-end gap-1">
      {item.status !== "DRAFT" && (
        <IconButton
          size={large ? "icon-lg" : undefined}
          label={
            item.status === "PUBLISHED"
              ? T.HIDE_NAMED(item.name)
              : T.SHOW_NAMED(item.name)
          }
          loading={busy}
          onClick={onToggle}
        >
          {/* Đang gửi: spinner của nút thay icon. */}
          {busy ? null : item.status === "PUBLISHED" ? (
            <EyeOff aria-hidden />
          ) : (
            <Eye aria-hidden />
          )}
        </IconButton>
      )}
      <IconButton
        size={large ? "icon-lg" : undefined}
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

/**
 * Một bệnh trong bảng (từ 1024): cả dòng bấm được sang S2. Ô chính là tên `type-title` + loại
 * cây meta 14 (DS 7.10 bản 2.1, như cột "Kết quả" của `history`); mã lớp cắt một dòng ở 192
 * (mã thật dài tới 39 ký tự) để bảng vừa 1024; mã đầy đủ ở `title`, ở S2 và S6.
 */
function DiseaseRow(props: DiseaseItemProps) {
  const T = useText(CATALOG_TEXT)
  const { item } = props
  return (
    <TableRow clickable className={LINK_ROW_CLASS}>
      <TableCell align={COL.name.align} className="w-full max-w-0 min-w-48">
        <div className="grid min-w-0">
          <Link
            href={diseaseEditHref(item.id)}
            className={cn("truncate type-title text-fg", STRETCHED_LINK)}
          >
            {item.name}
          </Link>
          <span className="truncate type-body text-fg-subtlest">
            {item.crop.name}
          </span>
        </div>
      </TableCell>
      <TableCell align={COL.classCode.align} className="whitespace-nowrap">
        {item.classCode ? (
          <span
            title={item.classCode}
            className="block max-w-48 truncate type-code text-fg-subtle"
          >
            {item.classCode}
          </span>
        ) : (
          <span className="text-fg-subtlest">{T.UNASSIGNED}</span>
        )}
      </TableCell>
      <TableCell align={COL.status.align} className="whitespace-nowrap">
        <PublishStatusTag status={item.status} />
      </TableCell>
      <TableCell align={COL.featured.align} className="whitespace-nowrap">
        <Featured featured={item.isFeatured} />
      </TableCell>
      <TableCell
        align={COL.updated.align}
        className="whitespace-nowrap tabular-nums"
      >
        {formatDate(item.updatedAt)}
      </TableCell>
      <TableCell align={COL.actions.align} className="w-px py-0 pr-2 pl-0">
        <RowActions {...props} />
      </TableCell>
    </TableRow>
  )
}

/** Một bệnh trong danh sách thẻ (dưới 1024). */
function DiseaseListItem(props: DiseaseItemProps) {
  const T = useText(CATALOG_TEXT)
  const { item } = props
  const meta = [
    item.crop.name,
    item.classCode ?? T.UNASSIGNED,
    formatDate(item.updatedAt),
  ].join(" · ")
  return (
    <li className={LIST_ITEM_CLASS}>
      <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
        <Link
          href={diseaseEditHref(item.id)}
          className={cn("truncate type-title text-fg", STRETCHED_LINK)}
        >
          {item.name}
        </Link>
        <div className="flex flex-wrap gap-2">
          <PublishStatusTag status={item.status} />
          {item.isFeatured && <Tag variant="highlight">{T.FEATURED}</Tag>}
        </div>
        <p className="m-0 type-body [overflow-wrap:anywhere] text-fg-subtlest">
          {meta}
        </p>
      </div>
      <div className="-mr-2 shrink-0 self-center">
        <RowActions {...props} large />
      </div>
    </li>
  )
}
