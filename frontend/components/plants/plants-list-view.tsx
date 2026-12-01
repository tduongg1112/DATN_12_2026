"use client"

import * as React from "react"
import Link from "next/link"
import { Sprout } from "lucide-react"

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

/** Lưới thẻ cây: 1 cột (mobile), 2 (768–1023), 3 (≥ 1024) (DS 8). */
const GRID_CLASS =
  "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6"

/**
 * S1 Cây trồng của tôi (US-01; BR-01, 04, 12; OQ-45): lưới thẻ, 10 cây mỗi lần, "Xem thêm".
 * Thứ tự do API sắp ("Đang có bệnh" → "Đang điều trị" → còn lại). Tự vẽ page header vì nút
 * "Thêm cây" ẩn khi chưa có cây (trạng thái rỗng đã có Primary "Thêm cây", DS2-08).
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
      // Mobile: chừa chỗ cho nút "Thêm cây" dính đáy (cao 40 + cách 24, `pb-16` theo thang DS 4.1).
      <div className="grid grid-cols-1 gap-4 max-md:pb-16 lg:gap-6">
        <ul className={cn(GRID_CLASS, "m-0 list-none p-0")}>
          {items.map((plant) => (
            <li key={plant.id} className="min-w-0">
              <PlantCard plant={plant} />
            </li>
          ))}
        </ul>
        {hasMore && (
          <Button
            variant="secondary-gray"
            className="justify-self-center"
            loading={loadingMore}
            onClick={loadMore}
          >
            {T.LOAD_MORE}
          </Button>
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
              size="lg"
              className="max-md:hidden"
              nativeButton={false}
              render={<Link href={plantNewHref()} />}
            >
              {T.ADD}
            </Button>
          )
        }
      />
      {content}
      {/* Dưới 768: "Thêm cây" dính đáy ngay trên dock, không bị dock che (DS 6.2). */}
      {hasList && (
        <div className="fixed inset-x-4 bottom-[calc(84px+env(safe-area-inset-bottom,0px))] z-10 md:hidden">
          <Button
            size="lg"
            className="w-full"
            nativeButton={false}
            render={<Link href={plantNewHref()} />}
          >
            {T.ADD}
          </Button>
        </div>
      )}
    </>
  )
}

/** Khung chờ đúng hình (DS 7.15): 3 thẻ có ảnh 16:9. */
export function PlantsListSkeleton() {
  const T = useText(PLANTS_TEXT)
  return (
    <div role="status" aria-live="polite" className={GRID_CLASS}>
      <span className="sr-only">{T.LOADING}</span>
      {[0, 1, 2].map((i) => (
        // Đúng hình thẻ cây bản 2.1: padding 12, tên L2 (28), meta 14.
        <Card key={i} className="gap-3 p-3 md:p-3" aria-hidden>
          <Skeleton className="aspect-video rounded-md" />
          <Skeleton className="mx-1 h-7 w-2/3" />
          <Skeleton className="mx-1 mb-1 h-5 w-1/2" />
        </Card>
      ))}
    </div>
  )
}
