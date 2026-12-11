"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { SearchX } from "lucide-react"

import { FilterChipSelect } from "@/components/ds/filter-chip"
import { SearchField } from "@/components/ds/search-field"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { libraryApi } from "@/lib/api/library"
import { pickText, UI_TEXT, useLocale, useText } from "@/lib/i18n"
import { LIBRARY_PAGE_SIZE, LIBRARY_TEXT } from "@/lib/library/text"
import { libraryHref, parsePositiveId, ROUTES } from "@/lib/navigation"
import type { DiseaseCard as DiseaseCardData } from "@/lib/types/library"
import { cn } from "@/lib/utils"

import { DiseaseCard } from "./disease-card"

/** Chờ 300 ms sau phím cuối mới tìm (design_system/screens/disease_library.md S2). */
const SEARCH_DEBOUNCE_MS = 300
/** Cùng giới hạn với API (OQ-37). */
const QUERY_MAX_LENGTH = 100

interface MorePages {
  filterKey: string
  items: DiseaseCardData[]
  page: number
}

/** Lưới thẻ (Figma U7, M7): 1 cột (mobile, cách 20), 2 (768–1023), 3 (1024–1279), 4 (≥ 1280); cách 24. */
const GRID_CLASS =
  "grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3 xl:grid-cols-4"

/**
 * S2 "Bệnh cây hay gặp" / Xem tất cả (US-02; BR-01, 05, 11), bố cục v4 theo Figma U7, M7: thanh
 * lọc (ô tìm + chip loại cây) trên lưới thẻ có ảnh, "Xem thêm" cuối lưới. Từ 768 thanh lọc là tấm
 * kính bo 28 (ô tìm co giãn bên trái, chip bên phải); dưới 768 ô tìm rộng hết, hàng chip ở dưới.
 * Bộ lọc nằm trên URL (`?crop=&q=`) để quay lại từ trang chi tiết vẫn giữ. Đọc `useSearchParams`
 * nên trang phải bọc `<Suspense>`.
 */
export function LibraryListView() {
  const T = useText(LIBRARY_TEXT)
  const ui = useText(UI_TEXT)
  const locale = useLocale()
  const router = useRouter()
  const searchParams = useSearchParams()
  const crops = useApiRequest("crops", (signal) => libraryApi.crops(signal))
  const urlCropId = parsePositiveId(searchParams.get("crop"))
  // `?crop=` không có trong danh sách loại cây (đã ẩn, gõ tay sai): bỏ lọc, về "Tất cả".
  const cropUnknown =
    urlCropId !== null &&
    crops.data !== undefined &&
    !crops.data.some((c) => c.id === urlCropId)
  const cropId = cropUnknown ? null : urlCropId
  // URL gõ tay dài quá giới hạn của API thì chỉ lấy 100 ký tự đầu (OQ-37).
  const query = (searchParams.get("q") ?? "").trim().slice(0, QUERY_MAX_LENGTH)
  // Có cả ngôn ngữ: đổi ngôn ngữ thì bỏ các trang "Xem thêm" đã tải bằng ngôn ngữ cũ (trang 1
  // tự tải lại vì `useApiRequest` gắn ngôn ngữ vào khoá).
  const filterKey = `${cropId ?? "all"}|${query}|${locale}`

  const [text, setText] = React.useState(query)
  const searchTimer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(searchTimer.current), [])

  // URL đổi từ ngoài (bấm "Thư viện" ở sidebar, nút quay lại) thì ô tìm theo URL.
  // `pushedQ`: giá trị `q` trang này vừa ghi, để không ghi đè chữ đang gõ khi URL cập nhật.
  const [pushedQ, setPushedQ] = React.useState<string | null>(null)
  const [seenQ, setSeenQ] = React.useState(query)
  if (query !== seenQ) {
    setSeenQ(query)
    setPushedQ(null)
    if (query !== pushedQ) setText(query)
  }

  const applyFilter = React.useCallback(
    (next: { cropId: number | null; q: string }) => {
      window.clearTimeout(searchTimer.current)
      const q = next.q.trim()
      if (q !== query) setPushedQ(q)
      router.replace(libraryHref({ cropId: next.cropId, q }), {
        scroll: false,
      })
    },
    [router, query]
  )

  React.useEffect(() => {
    if (cropUnknown) {
      router.replace(libraryHref({ cropId: null, q: query }), { scroll: false })
    }
  }, [cropUnknown, router, query])

  function handleTextChange(value: string) {
    setText(value)
    window.clearTimeout(searchTimer.current)
    if (value === "") {
      applyFilter({ cropId, q: "" })
      return
    }
    searchTimer.current = window.setTimeout(
      () => applyFilter({ cropId, q: value }),
      SEARCH_DEBOUNCE_MS
    )
  }

  // Có `?crop=` thì chờ danh sách loại cây để biết mã còn dùng được không.
  const waitCrops = urlCropId !== null && !crops.data && !crops.error
  const firstPage = useApiRequest(
    waitCrops ? null : `diseases|${filterKey}`,
    (signal) =>
      libraryApi.diseases(
        { cropId, q: query, page: 1, pageSize: LIBRARY_PAGE_SIZE },
        signal
      )
  )

  const [more, setMore] = React.useState<MorePages | null>(null)
  const [loadingMore, setLoadingMore] = React.useState(false)
  const extra = more?.filterKey === filterKey ? more : null
  const items = firstPage.data
    ? [...firstPage.data.items, ...(extra?.items ?? [])]
    : []
  const total = firstPage.data?.total ?? 0
  // Đếm theo số trang đã tải: mục trùng bị lọc bỏ thì `items.length` có thể không bao giờ
  // tới `total`, nút "Xem thêm" sẽ không tắt.
  const pagesLoaded = extra?.page ?? 1
  const hasMore = !firstPage.loading && pagesLoaded * LIBRARY_PAGE_SIZE < total

  async function handleLoadMore() {
    const page = (extra?.page ?? 1) + 1
    setLoadingMore(true)
    try {
      const next = await libraryApi.diseases({
        cropId,
        q: query,
        page,
        pageSize: LIBRARY_PAGE_SIZE,
      })
      const seen = new Set(items.map((d) => d.id))
      setMore({
        filterKey,
        page,
        items: [
          ...(extra?.items ?? []),
          ...next.items.filter((d) => !seen.has(d.id)),
        ],
      })
    } catch (error) {
      notify(
        isApiError(error)
          ? error.message
          : pickText(CLIENT_ERRORS).INTERNAL_ERROR,
        {
          tone: "danger",
        }
      )
    } finally {
      setLoadingMore(false)
    }
  }

  const cropOptions = (crops.data ?? []).map((c) => ({
    value: c.id,
    label: c.name,
  }))

  let content: React.ReactNode
  if (firstPage.error) {
    content = (
      <ErrorState
        message={firstPage.error.message}
        onRetry={firstPage.reload}
      />
    )
  } else if (!firstPage.data) {
    content = <LibraryListSkeleton />
  } else if (total === 0 && !firstPage.loading) {
    const hasFilter = cropId !== null || query !== ""
    content = (
      <Card>
        <EmptyState
          illustration="search-empty"
          icon={SearchX}
          message={T.NO_MATCH}
          action={{
            label: T.DIAGNOSE_BY_IMAGE,
            href: ROUTES.diagnose,
          }}
          secondaryAction={
            hasFilter
              ? {
                  label: ui.CLEAR_FILTERS,
                  onClick: () => {
                    setText("")
                    applyFilter({ cropId: null, q: "" })
                  },
                }
              : undefined
          }
        />
      </Card>
    )
  } else {
    content = (
      <>
        <ul
          aria-busy={firstPage.loading}
          className={cn(
            GRID_CLASS,
            "m-0 list-none p-0 transition-opacity duration-[var(--dur-base)] ease-standard",
            firstPage.loading && "opacity-60"
          )}
        >
          {items.map((disease) => (
            <li key={disease.id} className="min-w-0">
              <DiseaseCard disease={disease} variant="tile" headingAs="h2" />
            </li>
          ))}
        </ul>
        {hasMore && (
          <Button
            variant="secondary-gray"
            className="justify-self-center"
            loading={loadingMore}
            onClick={handleLoadMore}
          >
            {T.LOAD_MORE}
          </Button>
        )}
      </>
    )
  }

  return (
    // `grid-cols-1` (= minmax(0, 1fr)): hàng chip không xuống dòng không được nới rộng trang.
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      {/* Thanh lọc (Figma U7, M7): từ 768 là tấm kính (`glass`) bo 28 padding 12; ô tìm co giãn,
       * lọc loại cây bằng chip "Tất cả" + chip sổ "Chọn loại cây" (DS2-19) bên phải. */}
      <div
        data-on="canvas"
        className="flex min-w-0 flex-col gap-3 md:flex-row md:items-center md:gap-2.5 md:rounded-2xl md:p-3 md:glass"
      >
        <SearchField
          value={text}
          onChange={handleTextChange}
          label={T.SEARCH_LABEL}
          clearLabel={T.CLEAR_SEARCH}
          maxLength={QUERY_MAX_LENGTH}
          className="md:w-auto md:min-w-0 md:flex-1"
        />
        {/* Đang tải loại cây: khung chờ (tránh chip sổ hiện id thô khi mở link có `crop`). */}
        {crops.data || crops.error ? (
          <FilterChipSelect<number>
            options={cropOptions}
            value={cropId}
            onChange={(next) => applyFilter({ cropId: next, q: text })}
            label={T.CROP_FILTER_LABEL}
            allLabel={T.ALL_CROPS}
            placeholder={T.CHOOSE_CROP}
            className="min-w-0 md:shrink-0 md:flex-nowrap"
          />
        ) : (
          <Skeleton className="h-9 w-56 shrink-0 rounded-full" />
        )}
      </div>
      {content}
    </div>
  )
}

/** Khung chờ đúng hình lưới thẻ có ảnh (DS 7.15). */
export function LibraryListSkeleton() {
  const T = useText(LIBRARY_TEXT)
  return (
    <div role="status" aria-live="polite" className={GRID_CLASS}>
      <span className="sr-only">{T.LOADING}</span>
      {[0, 1, 2, 3].map((i) => (
        // Đúng hình thẻ `tile` v4: padding 12, ảnh, tên, loại cây, mô tả, tag mức nguy hại.
        <Card key={i} className="gap-3 p-3 md:p-3">
          <Skeleton className="aspect-[9/4] rounded-md md:aspect-[3/2]" />
          <Skeleton className="mx-1 h-5 w-3/4" />
          <Skeleton className="mx-1 h-4 w-1/3" />
          <Skeleton className="mx-1 h-4 w-full" />
          <Skeleton className="mx-1 h-6.5 w-28 rounded-full" />
        </Card>
      ))}
    </div>
  )
}
