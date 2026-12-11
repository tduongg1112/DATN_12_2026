"use client"

import * as React from "react"
import Link from "next/link"
import { Plus, Sprout } from "lucide-react"

import { PageHeader } from "@/components/ds/page-header"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { plantsApi } from "@/lib/api/plants"
import { useDocumentTitle, useText } from "@/lib/i18n"
import { plantNewHref, ROUTES } from "@/lib/navigation"
import { PLANTS_PAGE_SIZE, PLANTS_TEXT } from "@/lib/plants/text"
import type { PlantCard as PlantCardData } from "@/lib/types/plants"
import { cn } from "@/lib/utils"

import { PlantCard } from "./plant-card"

/**
 * Lưới thẻ cây (v4 Figma U5, M5): 1 cột dưới 768 (cách 12), 2 cột từ 768, 3 cột từ 1280 (thẻ
 * dưới ~300 thì hàng tag và ngày chẩn đoán bị chật), cách 24.
 */
const GRID_CLASS =
  "grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6 xl:grid-cols-3"

/**
 * S1 Cây trồng của tôi (US-01; BR-01, 04, 12; OQ-45; v4 Figma U5, M5): lưới thẻ, 10 cây mỗi lần,
 * "Xem thêm". Thứ tự do API sắp ("Đang có bệnh" → "Đang điều trị" → còn lại). Tự vẽ page header
 * vì nút "Thêm cây" (nút Sprout duy nhất của màn) ẩn khi chưa có cây: trạng thái rỗng đã có
 * Primary "Thêm cây" cùng nút phụ (ngoại lệ hai nút, DS2-08). Dưới 768 nút "Thêm cây" dính đáy
 * trên dock thay vì nằm ở hàng tiêu đề (giữ hành vi của code, khung M5 không vẽ phần này).
 */
export function PlantsListView() {
  const T = useText(PLANTS_TEXT)
  const clientErrors = useText(CLIENT_ERRORS)
  useDocumentTitle(T.PAGE_TITLE)
  const firstPage = useApiRequest("plants|1", (signal) =>
    plantsApi.list({ page: 1, pageSize: PLANTS_PAGE_SIZE }, signal)
  )
  const [more, setMore] = React.useState<{
    page: number
    items: PlantCardData[]
  } | null>(null)
  const [loadingMore, setLoadingMore] = React.useState(false)

  const items = firstPage.data
    ? [...firstPage.data.items, ...(more?.items ?? [])]
    : []
  const total = firstPage.data?.total ?? 0
  const hasMore = items.length < total

  async function loadMore() {
    const page = (more?.page ?? 1) + 1
    setLoadingMore(true)
    try {
      const next = await plantsApi.list({ page, pageSize: PLANTS_PAGE_SIZE })
      const seen = new Set(items.map((p) => p.id))
      setMore({
        page,
        items: [
          ...(more?.items ?? []),
          ...next.items.filter((p) => !seen.has(p.id)),
        ],
      })
    } catch (error) {
      notify(isApiError(error) ? error.message : clientErrors.INTERNAL_ERROR, {
        tone: "danger",
      })
    } finally {
      setLoadingMore(false)
    }
  }

  const empty = firstPage.data !== undefined && total === 0
  const hasList = items.length > 0

  let content: React.ReactNode
  if (firstPage.error) {
    content = (
      <ErrorState
        message={firstPage.error.message}
        onRetry={firstPage.reload}
      />
    )
  } else if (!firstPage.data) {
    content = <PlantsListSkeleton />
  } else if (empty) {
    content = (
      <Card>
        <EmptyState
          illustration="plants-empty"
          icon={Sprout}
          message={T.EMPTY}
          action={{ label: T.ADD, href: plantNewHref() }}
          secondaryAction={{ label: T.DIAGNOSE_NOW, href: ROUTES.diagnose }}
        />
      </Card>
    )
  } else {
    content = (
      // Mobile: chừa chỗ cho nút "Thêm cây" dính đáy (cao 52 + cách 12).
      <div className="grid grid-cols-1 gap-6 max-md:pb-16">
        <ul className={cn(GRID_CLASS, "m-0 list-none p-0")}>
          {items.map((plant) => (
            <li key={plant.id} className="min-w-0">
              <PlantCard plant={plant} />
            </li>
          ))}
        </ul>
        {hasMore && (
          // Nút Secondary Gray nằm thẳng trên nền trang: nền trắng nhờ `data-on="canvas"`.
          <div data-on="canvas" className="grid justify-items-center">
            <Button
              variant="secondary-gray"
              loading={loadingMore}
              onClick={loadMore}
            >
              {T.LOAD_MORE}
            </Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title={T.PAGE_TITLE}
        actions={
          empty ? null : (
            <Button
              className="max-md:hidden"
              nativeButton={false}
              render={<Link href={plantNewHref()} />}
            >
              <Plus aria-hidden />
              {T.ADD}
            </Button>
          )
        }
      />
      {content}
      {/* Dưới 768: "Thêm cây" dính đáy trên dock kèm nền chuyển mờ tránh đè cắt nội dung. */}
      {hasList && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-canvas via-canvas/95 to-transparent px-5 pt-6 pb-[calc(94px+env(safe-area-inset-bottom,0px))] md:hidden">
          <Button
            className="pointer-events-auto w-full"
            nativeButton={false}
            render={<Link href={plantNewHref()} />}
          >
            <Plus aria-hidden />
            {T.ADD}
          </Button>
        </div>
      )}
    </>
  )
}

/** Khung chờ đúng hình (DS 7.15): 3 thẻ; từ 768 ảnh 16:10 ở trên, dưới 768 ảnh 88 bên trái. */
export function PlantsListSkeleton() {
  const T = useText(PLANTS_TEXT)
  return (
    <div role="status" aria-live="polite" className={GRID_CLASS}>
      <span className="sr-only">{T.LOADING}</span>
      {[0, 1, 2].map((i) => (
        // Đúng hình thẻ cây v4: padding 12, tên 18, hàng tag loại cây và ngày.
        <Card
          key={i}
          className="flex-row items-center gap-4 p-3 md:flex-col md:items-stretch md:gap-0 md:p-3"
          aria-hidden
        >
          <Skeleton className="size-22 shrink-0 rounded-md md:aspect-[16/10] md:size-auto" />
          <div className="grid flex-1 gap-2 md:gap-3 md:px-2 md:pt-4 md:pb-1">
            <Skeleton className="h-6 w-24 rounded-full md:hidden" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-6.5 w-1/2 rounded-full" />
          </div>
        </Card>
      ))}
    </div>
  )
}
