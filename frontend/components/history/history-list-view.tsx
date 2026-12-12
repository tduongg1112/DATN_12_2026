"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { History, ListChecks, SearchX } from "lucide-react"

import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { UserPageShell } from "@/components/layout/page-shells"
import { Button, BUTTON_TOUCH_CLASS } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCaption,
  TableColumnHeads,
  TableHeader,
} from "@/components/ui/table"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { historyApi } from "@/lib/api/history"
import { libraryApi } from "@/lib/api/library"
import { formatCount, useDocumentTitle, useLocale, useText } from "@/lib/i18n"
import {
  HISTORY_GROUPS,
  historyGroupOf,
  isDateRangeValid,
  parseDateInput,
  type HistoryGroup,
} from "@/lib/history/dates"
import {
  HISTORY_GROUP_LABEL,
  HISTORY_PAGE_SIZE,
  HISTORY_SELECT_MAX,
  HISTORY_TEXT,
  UNDO_TIMEOUT_MS,
} from "@/lib/history/text"
import { historyHref, parsePositiveId, ROUTES } from "@/lib/navigation"
import type { ResultType } from "@/lib/types/diagnosis"
import type { HistoryFilter, HistoryItem } from "@/lib/types/history"
import { cn } from "@/lib/utils"

import { HistoryFilters } from "./history-filters"
import {
  HistoryListItem,
  HistoryTableRow,
  useHistoryColumns,
} from "./history-row"

/** Chờ 300 ms sau phím cuối mới tìm (như thư viện). */
const SEARCH_DEBOUNCE_MS = 300
const RESULT_TYPES: ResultType[] = ["DISEASE", "HEALTHY", "UNCERTAIN"]
const NO_IDS: ReadonlySet<number> = new Set()

/** Bộ lọc đọc từ URL `?q=&crop=&result=&from=&to=` (design_system/screens/history.md S1). */
function readFilter(params: URLSearchParams): HistoryFilter {
  const result = params.get("result")
  const date = (key: string) => {
    const value = params.get(key)
    return parseDateInput(value) ? value : null
  }
  return {
    q: (params.get("q") ?? "").trim(),
    cropId: parsePositiveId(params.get("crop")),
    resultType: RESULT_TYPES.includes(result as ResultType)
      ? (result as ResultType)
      : null,
    fromDate: date("from"),
    toDate: date("to"),
  }
}

function errorMessage(error: unknown): string {
  return isApiError(error) ? error.message : CLIENT_ERRORS.INTERNAL_ERROR
}

/**
 * S1 Lịch sử tra cứu (US-01, 02, 06; BR-01 → 03, 08 → 11). Đọc `useSearchParams` nên trang
 * phải bọc `<Suspense>`. Tự dựng khung trang để nút "Chọn" nằm ở hàng tiêu đề trang.
 *
 * Bố cục v4 (Figma U4, M4; design_system/screens/history.md): hàng tiêu đề có nút "Chọn"/"Xong"
 * (viền); thanh lọc là tấm kính (`glass`) bo 28; dưới là thẻ bảng bo 28 (từ 1280) hoặc danh sách
 * thẻ (dưới 1280; từ 768 hai cột); "Xem thêm" căn giữa phía dưới. Thanh chọn nhiều là tấm kính: từ 768 dính đầu
 * vùng nội dung, dưới 768 dính đáy ngay trên dock (DS2-18).
 */
export function HistoryListView() {
  const T = useText(HISTORY_TEXT)
  const groupLabel = useText(HISTORY_GROUP_LABEL)
  const locale = useLocale()
  useDocumentTitle(T.PAGE_TITLE)
  const router = useRouter()
  const searchParams = useSearchParams()
  const filter = readFilter(searchParams)
  const rangeValid = isDateRangeValid(filter.fromDate, filter.toDate)
  const filterKey = JSON.stringify(filter)
  const hasFilter = Boolean(
    filter.q ||
    filter.cropId ||
    filter.resultType ||
    filter.fromDate ||
    filter.toDate
  )

  // --- Ô tìm (chờ 300 ms) và các bộ lọc khác ghi lên URL -----------------------
  const [text, setText] = React.useState(filter.q)
  const urlDates = {
    fromDate: filter.fromDate ?? "",
    toDate: filter.toDate ?? "",
  }
  const [dates, setDates] = React.useState(urlDates)
  const searchTimer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(searchTimer.current), [])

  // URL đổi từ ngoài (bấm "Lịch sử" ở sidebar, nút quay lại) thì ô tìm và ô ngày theo URL.
  // `pushedQ`: giá trị `q` trang này vừa ghi, để không ghi đè chữ đang gõ khi URL cập nhật.
  const [pushedQ, setPushedQ] = React.useState<string | null>(null)
  const [seenQ, setSeenQ] = React.useState(filter.q)
  if (filter.q !== seenQ) {
    setSeenQ(filter.q)
    setPushedQ(null)
    if (filter.q !== pushedQ) setText(filter.q)
  }
  const urlDatesKey = `${urlDates.fromDate}|${urlDates.toDate}`
  const [seenDates, setSeenDates] = React.useState(urlDatesKey)
  if (urlDatesKey !== seenDates) {
    setSeenDates(urlDatesKey)
    if (
      dates.fromDate !== urlDates.fromDate ||
      dates.toDate !== urlDates.toDate
    ) {
      setDates(urlDates)
    }
  }

  const applyFilter = React.useCallback(
    (next: Partial<HistoryFilter>) => {
      window.clearTimeout(searchTimer.current)
      // Đổi bộ lọc khác khi còn chữ chưa kịp tìm: tìm luôn chữ đang có trong ô.
      const q = next.q ?? text.trim()
      if (q !== filter.q) setPushedQ(q)
      router.replace(historyHref({ ...filter, ...next, q }), { scroll: false })
    },
    // `filter` dựng lại mỗi lần render; `filterKey` đại diện đúng giá trị của nó.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router, filterKey, text]
  )

  function handleTextChange(value: string) {
    setText(value)
    window.clearTimeout(searchTimer.current)
    if (value === "") {
      applyFilter({ q: "" })
      return
    }
    searchTimer.current = window.setTimeout(
      () => applyFilter({ q: value.trim() }),
      SEARCH_DEBOUNCE_MS
    )
  }

  function handleDateChange(next: { fromDate: string; toDate: string }) {
    setDates(next)
    // Ngày gõ dở (chưa hợp lệ) thì chưa đổi bộ lọc.
    const complete = (v: string) => v === "" || parseDateInput(v) !== null
    if (complete(next.fromDate) && complete(next.toDate)) {
      applyFilter({
        fromDate: next.fromDate || null,
        toDate: next.toDate || null,
      })
    }
  }

  function clearFilters() {
    setText("")
    setDates({ fromDate: "", toDate: "" })
    window.clearTimeout(searchTimer.current)
    router.replace(ROUTES.history, { scroll: false })
  }

  // --- Dữ liệu: trang 1 theo bộ lọc, "Xem thêm", mục vừa xoá ----------------------
  /** Tăng sau khi xoá hoặc hoàn tác để tải lại từ trang 1. */
  const [version, setVersion] = React.useState(0)
  const listKey = `${filterKey}#${version}`
  const crops = useApiRequest("crops", (signal) => libraryApi.crops(signal))
  const firstPage = useApiRequest(
    rangeValid ? `history|${listKey}` : null,
    (signal) =>
      historyApi.list(filter, { page: 1, pageSize: HISTORY_PAGE_SIZE }, signal)
  )
  const [more, setMore] = React.useState<{
    key: string
    page: number
    items: HistoryItem[]
  } | null>(null)
  const [loadingMore, setLoadingMore] = React.useState(false)
  /** Mục vừa xoá: ẩn ngay, không chờ tải lại. */
  const [removed, setRemoved] = React.useState<{
    key: string
    ids: ReadonlySet<number>
  } | null>(null)

  const extra = more?.key === listKey ? more : null
  const removedIds = removed?.key === filterKey ? removed.ids : NO_IDS
  // Khoảng ngày sai: không gọi API và không hiện danh sách của bộ lọc trước (screens S1).
  const page = rangeValid ? firstPage.data : undefined
  const loaded = page ? [...page.items, ...(extra?.items ?? [])] : []
  const items = loaded.filter((item) => !removedIds.has(item.id))
  const serverTotal = page?.total ?? 0
  const total = Math.max(
    0,
    serverTotal - loaded.filter((i) => removedIds.has(i.id)).length
  )
  // Đếm theo số trang đã tải: mục trùng bị lọc bỏ thì `loaded.length` có thể không bao giờ
  // tới `serverTotal`, nút "Xem thêm" sẽ không tắt.
  const hasMore =
    !firstPage.loading && (extra?.page ?? 1) * HISTORY_PAGE_SIZE < serverTotal

  async function handleLoadMore() {
    const page = (extra?.page ?? 1) + 1
    setLoadingMore(true)
    try {
      const next = await historyApi.list(filter, {
        page,
        pageSize: HISTORY_PAGE_SIZE,
      })
      const seen = new Set(loaded.map((i) => i.id))
      setMore({
        key: listKey,
        page,
        items: [
          ...(extra?.items ?? []),
          ...next.items.filter((i) => !seen.has(i.id)),
        ],
      })
    } catch (error) {
      notify(errorMessage(error), { tone: "danger" })
    } finally {
      setLoadingMore(false)
    }
  }

  // --- Chọn nhiều, xoá, hoàn tác (BR-08, TD-27) ------------------------------------
  const [selecting, setSelecting] = React.useState(false)
  const [selection, setSelection] = React.useState<{
    key: string
    ids: ReadonlySet<number>
  } | null>(null)
  const selectedIds = selection?.key === filterKey ? selection.ids : NO_IDS
  const selectFull = selectedIds.size >= HISTORY_SELECT_MAX
  const [pending, setPending] = React.useState<HistoryItem[] | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  function setSelected(ids: ReadonlySet<number>) {
    setSelection({ key: filterKey, ids })
  }

  function toggle(id: number) {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else if (next.size < HISTORY_SELECT_MAX) next.add(id)
    setSelected(next)
  }

  function selectAll() {
    setSelected(
      new Set(items.slice(0, HISTORY_SELECT_MAX).map((item) => item.id))
    )
  }

  function stopSelecting() {
    setSelecting(false)
    setSelected(NO_IDS)
  }

  async function restore(ids: number[]) {
    try {
      await historyApi.restore(ids)
      setRemoved((prev) => {
        if (!prev) return prev
        const next = new Set(prev.ids)
        ids.forEach((id) => next.delete(id))
        return { key: prev.key, ids: next }
      })
      setVersion((v) => v + 1)
      notify(T.RESTORED(ids.length), { tone: "success" })
    } catch (error) {
      notify(errorMessage(error), { tone: "danger" })
    }
  }

  async function confirmDelete() {
    if (!pending) return
    const ids = pending.map((item) => item.id)
    setDeleting(true)
    try {
      await historyApi.remove(ids)
      setRemoved((prev) => ({
        key: filterKey,
        ids: new Set([...(prev?.key === filterKey ? prev.ids : []), ...ids]),
      }))
      setVersion((v) => v + 1)
      setPending(null)
      stopSelecting()
      notify(T.DELETED(ids.length), {
        timeout: UNDO_TIMEOUT_MS,
        action: { label: T.UNDO, onClick: () => void restore(ids) },
      })
    } catch (error) {
      setPending(null)
      if (isApiError(error) && error.code === "DIAGNOSIS_NOT_FOUND") {
        // OQ-111: lượt đã bị xoá ở tab khác → bỏ chọn và tải lại danh sách để không lặp lại 404.
        stopSelecting()
        setVersion((v) => v + 1)
      }
      notify(errorMessage(error), { tone: "danger" })
    } finally {
      setDeleting(false)
    }
  }

  // --- Nội dung ----------------------------------------------------------------------
  const [now] = React.useState(() => new Date())
  let content: React.ReactNode
  if (firstPage.error) {
    // `ErrorState` tự là một thẻ (không bọc thêm `<Card>` để khỏi thành khối lồng).
    content = (
      <ErrorState
        message={firstPage.error.message}
        onRetry={firstPage.reload}
      />
    )
  } else if (!page) {
    content = rangeValid ? (
      <HistoryRowsSkeleton />
    ) : (
      <Card>
        <EmptyState
          illustration="search-empty"
          icon={SearchX}
          message={T.DATE_RANGE_INVALID}
          action={{ label: T.CLEAR_FILTERS, onClick: clearFilters }}
        />
      </Card>
    )
  } else if (total === 0 && !firstPage.loading) {
    content = (
      <Card>
        {hasFilter ? (
          <EmptyState
            illustration="search-empty"
            icon={SearchX}
            message={T.NO_MATCH}
            action={{ label: T.CLEAR_FILTERS, onClick: clearFilters }}
          />
        ) : (
          <EmptyState
            illustration="history-empty"
            icon={History}
            message={T.EMPTY}
            action={{ label: T.DIAGNOSE_NOW, href: ROUTES.diagnose }}
          />
        )}
      </Card>
    )
  } else {
    const groups = HISTORY_GROUPS.map((group) => ({
      group,
      items: items.filter((i) => historyGroupOf(i.createdAt, now) === group),
    })).filter((g) => g.items.length > 0)
    const rowProps = (item: HistoryItem) => ({
      item,
      selecting,
      selected: selectedIds.has(item.id),
      selectDisabled: selectFull,
      onToggle: () => toggle(item.id),
      onDelete: () => setPending([item]),
    })
    content = (
      <div
        aria-busy={firstPage.loading}
        className={cn(
          "transition-opacity duration-[var(--dur-base)] ease-standard",
          firstPage.loading && "opacity-60"
        )}
      >
        <HistoryTable groups={groups} selecting={selecting}>
          {(item) => <HistoryTableRow key={item.id} {...rowProps(item)} />}
        </HistoryTable>
        <div className="grid grid-cols-1 gap-5 xl:hidden">
          {groups.map(({ group, items: groupItems }) => (
            <section
              key={group}
              aria-labelledby={`history-group-${group}`}
              className="grid grid-cols-1 gap-3"
            >
              <h2 id={`history-group-${group}`} className={GROUP_LABEL_CLASS}>
                {groupLabel[group]}
              </h2>
              <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2">
                {groupItems.map((item) => (
                  <HistoryListItem key={item.id} {...rowProps(item)} />
                ))}
              </ul>
            </section>
          ))}
        </div>
        {hasMore && (
          // "Xem thêm" (OQ-37) căn giữa dưới danh sách, nút viền nằm thẳng trên nền trang.
          <div data-on="canvas" className="grid justify-items-center pt-6">
            <Button
              variant="secondary-gray"
              loading={loadingMore}
              onClick={handleLoadMore}
            >
              {T.LOAD_MORE}
            </Button>
          </div>
        )}
      </div>
    )
  }

  const canSelect = items.length > 0
  const deleteSelected = () =>
    setPending(items.filter((i) => selectedIds.has(i.id)))
  const selectBar = (
    <SelectBar
      count={selectedIds.size}
      full={selectFull}
      onSelectAll={selectAll}
      onDelete={deleteSelected}
    />
  )

  // Mô tả page header: tổng theo bộ lọc hiện tại (P9); chỉ hiện khi đã tải và có lượt.
  const description =
    page && !firstPage.error && total > 0
      ? T.TOTAL(formatCount(total, locale))
      : undefined
  // v4 (Figma U4, M4): nút "Chọn" nằm ở hàng tiêu đề trang, kiểu viền; dưới 768 cao 40 như M4.
  const selectButton =
    canSelect || selecting ? (
      <Button
        variant="tertiary-gray"
        aria-pressed={selecting}
        className="max-md:h-10 max-md:px-5"
        onClick={() => (selecting ? stopSelecting() : setSelecting(true))}
      >
        <ListChecks aria-hidden />
        {selecting ? T.DONE : T.SELECT}
      </Button>
    ) : null

  return (
    <UserPageShell
      title={T.PAGE_TITLE}
      description={description}
      actions={selectButton}
      actionsInline
    >
      {/* `grid-cols-1`: hàng chip, segmented không xuống dòng không được nới rộng trang. */}
      <div
        className={cn(
          "grid grid-cols-1 gap-5 md:gap-6",
          selecting && "max-md:pb-32"
        )}
      >
        <div className={FILTER_PANEL_CLASS}>
          <HistoryFilters
            text={text}
            onTextChange={handleTextChange}
            // Lỗi tải loại cây: vẫn hiện bộ lọc (chỉ còn "Tất cả").
            crops={crops.error ? [] : crops.data}
            cropId={filter.cropId}
            onCropChange={(cropId) => applyFilter({ cropId })}
            resultType={filter.resultType}
            onResultTypeChange={(resultType) => applyFilter({ resultType })}
            fromDate={dates.fromDate}
            toDate={dates.toDate}
            onDateChange={handleDateChange}
            dateError={rangeValid ? null : T.DATE_RANGE_INVALID}
            hasFilter={hasFilter}
            onClearFilters={clearFilters}
          />
        </div>
        {/*
         * Từ 768: thanh chọn nhiều ngay trên danh sách, dính đầu vùng nội dung khi cuộn (DS 7.10,
         * DS2-18; không có thanh trên nên dính ở `top-6`). Tấm kính bo 28 như thanh lọc.
         */}
        {selecting && (
          <div className="sticky top-6 z-20 hidden rounded-2xl glass px-6 py-3 md:block">
            {selectBar}
          </div>
        )}
        {content}
      </div>

      {/* Dưới 768: thanh chọn nhiều dính đáy ngay trên dock, không bị dock che (DS2-18). */}
      {selecting && (
        <div className="fixed inset-x-5 bottom-[calc(96px+env(safe-area-inset-bottom,0px))] z-10 rounded-2xl glass p-3 md:hidden">
          {selectBar}
        </div>
      )}

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null)
        }}
        title={T.CONFIRM_TITLE(pending?.length ?? 1)}
        description={
          <>
            <p className="m-0">{T.CONFIRM_BODY}</p>
            {pending?.some((item) => item.plant) && (
              <p className="m-0">{T.CONFIRM_PLANT_NOTE}</p>
            )}
          </>
        }
        confirmLabel={T.DELETE}
        cancelLabel={T.CANCEL}
        onConfirm={confirmDelete}
        busy={deleting}
      />
    </UserPageShell>
  )
}

/**
 * Thanh lọc v4 (Figma U4, M4; DS4-07): tấm kính bo 28 nằm trên nền trang, padding 12 (dưới 768
 * là 16); ô tìm, chip lọc, segmented và ô ngày bên trong.
 */
const FILTER_PANEL_CLASS = "glass min-w-0 rounded-2xl p-4 md:p-3"

/**
 * Nhãn nhóm thời gian ở danh sách thẻ (dưới 1280; v4 Figma M4): nhãn viết hoa 12 `type-label`
 * nằm thẳng trên nền trang, lùi 4 cho thẳng mép bo của thẻ.
 */
const GROUP_LABEL_CLASS = "m-0 px-1 type-label text-fg-subtle"

/**
 * Bảng S1 (từ 1280; DS 7.10, v4 Figma U4): thẻ bảng bo 28 padding 8 (`<Card>`), header trong
 * suốt với nhãn viết hoa; mỗi nhóm thời gian là một `tbody` mở đầu bằng dải nhóm (nền Moss 6%,
 * bo 12, nhãn viết hoa); dòng kẻ mảnh giữa các dòng, dòng đầu của nhóm không kẻ. Cột khai báo
 * một lần ở `useHistoryColumns` (cột chọn chỉ khi đang chọn, cột thao tác ẩn khi đang chọn).
 */
function HistoryTable({
  groups,
  selecting,
  children,
}: {
  groups: { group: HistoryGroup; items: HistoryItem[] }[]
  selecting: boolean
  children: (item: HistoryItem) => React.ReactNode
}) {
  const T = useText(HISTORY_TEXT)
  const groupLabel = useText(HISTORY_GROUP_LABEL)
  const columns = useHistoryColumns().list.filter((c) =>
    c.key === "select" ? selecting : c.key === "actions" ? !selecting : true
  )
  return (
    <Card className="hidden gap-0 rounded-2xl p-2 xl:flex">
      <Table framed={false}>
        <TableCaption>{T.PAGE_TITLE}</TableCaption>
        <TableHeader className="bg-transparent!">
          <TableColumnHeads columns={columns} />
        </TableHeader>
        {groups.map(({ group, items }) => (
          <TableBody key={group} className="[&>tr:nth-child(2)]:border-t-0">
            <tr>
              <th colSpan={columns.length} scope="colgroup" className="p-0">
                <span className="flex h-8 items-center rounded-sm bg-item-hover px-4 text-left type-label text-fg-subtle">
                  {groupLabel[group]}
                </span>
              </th>
            </tr>
            {items.map(children)}
          </TableBody>
        ))}
      </Table>
    </Card>
  )
}

/** Nút của thanh chọn nhiều: S (24) từ 768, cỡ nút bộ mobile dưới 768 (DS 4.3, DS2-33). */
const BAR_BUTTON_MOBILE = BUTTON_TOUCH_CLASS

/**
 * Thanh thao tác của chế độ chọn nhiều (BR-08, TD-27): "Đã chọn {n}", Secondary Gray S
 * "Chọn tất cả", Primary Negative S "Xoá" (vô hiệu khi chưa chọn mục nào); mobile cỡ L.
 */
function SelectBar({
  count,
  full,
  onSelectAll,
  onDelete,
}: {
  count: number
  full: boolean
  onSelectAll: () => void
  onDelete: () => void
}) {
  const T = useText(HISTORY_TEXT)
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <p
        className="m-0 mr-auto type-body font-medium text-fg"
        aria-live="polite"
      >
        {T.SELECTED(count)}
      </p>
      <Button
        variant="secondary-gray"
        size="sm"
        className={BAR_BUTTON_MOBILE}
        onClick={onSelectAll}
      >
        {T.SELECT_ALL}
      </Button>
      <Button
        variant="primary-negative"
        size="sm"
        className={BAR_BUTTON_MOBILE}
        disabled={count === 0}
        onClick={onDelete}
      >
        {T.DELETE}
      </Button>
      {full && (
        <p className="m-0 w-full type-footnote text-fg-subtle">
          {T.SELECT_LIMIT}
        </p>
      )}
    </div>
  )
}

/**
 * Khung chờ đúng hình (DS 7.15, v4): từ 1280 là thẻ bảng với header và 5 dòng cao 80 (ảnh 56,
 * tên, hai tag, thời gian, độ tin cậy); dưới 1280 là 4 thẻ (từ 768 hai cột).
 */
function HistoryRowsSkeleton() {
  const T = useText(HISTORY_TEXT)
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{T.LOADING}</span>
      <Card className="hidden gap-0 rounded-2xl p-2 xl:flex" aria-hidden>
        <div className="h-11" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex h-20 items-center gap-6 border-t border-line-subtlest px-4 nth-2:border-t-0"
          >
            <Skeleton className="size-14 shrink-0 rounded-md" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-4 w-1/5" />
            </div>
            <Skeleton className="h-7 w-28 rounded-full" />
            <Skeleton className="h-7 w-32 rounded-full" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-6 w-12" />
          </div>
        ))}
      </Card>
      <div className="grid gap-3 md:grid-cols-2 xl:hidden" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} className="gap-3">
            <div className="flex gap-3">
              <Skeleton className="size-14 shrink-0 rounded-md" />
              <div className="grid flex-1 content-start gap-2">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-7 w-28 rounded-full" />
          </Card>
        ))}
      </div>
    </div>
  )
}

/**
 * Khung chờ của `/history` (fallback của Suspense): khung trang có tiêu đề theo ngôn ngữ đang
 * dùng, rồi khung chờ cả trang.
 */
export function HistoryListFallback() {
  const T = useText(HISTORY_TEXT)
  return (
    <UserPageShell title={T.PAGE_TITLE}>
      <HistoryListSkeleton />
    </UserPageShell>
  )
}

/** Khung chờ cả trang (Suspense của `/history`): thanh lọc kính giả rồi các dòng chờ. */
function HistoryListSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <div className={cn(FILTER_PANEL_CLASS, "grid gap-3")} aria-hidden>
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-11 w-full max-w-md rounded-full" />
      </div>
      <HistoryRowsSkeleton />
    </div>
  )
}
