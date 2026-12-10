"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Bell } from "lucide-react"

import { EmptyState, ErrorState } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { UserPageShell } from "@/components/layout/page-shells"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { notificationsApi } from "@/lib/api/notifications"
import { formatDiagnosisTime } from "@/lib/diagnosis/text"
import { pickText, useDocumentTitle, useText } from "@/lib/i18n"
import { plantDetailHref } from "@/lib/navigation"
import {
  NOTIFICATIONS_PAGE_SIZE,
  NOTIFICATIONS_TEXT,
  unreadChanged,
} from "@/lib/notifications"
import type { NotificationView } from "@/lib/types/notifications"
import { cn } from "@/lib/utils"

function messageOf(error: unknown): string {
  return isApiError(error)
    ? error.message
    : pickText(CLIENT_ERRORS).INTERNAL_ERROR
}

/**
 * S6 Thông báo `/notifications` (my_plants US-10; BR-17, BR-19). Mới nhất trên; bấm một
 * thông báo thì đánh dấu đã đọc và mở chi tiết cây nếu thông báo gắn với lịch nhắc. Không có
 * xoá thông báo.
 *
 * Khuôn Danh sách (DS 8; design_system/screens/my_plants.md S6; Figma U9, M11): một card danh
 * sách rộng tối đa `--size-form`; có chưa đọc thì header card có link "Đánh dấu tất cả đã đọc"
 * sát mép phải. Mục chưa đọc có chấm `bg-indicator-info` 8; tiêu đề `type-title` 16, đã đọc
 * thì về weight thường và `text-fg-subtle` (M10). Thời gian là meta `type-body text-fg-subtlest`
 * (bản 2.1). "Xem thêm" là nút Tertiary Gray giữa card.
 */
export function NotificationsView() {
  const T = useText(NOTIFICATIONS_TEXT)
  useDocumentTitle(T.TITLE)
  const router = useRouter()
  /** Tăng sau "Đánh dấu tất cả đã đọc" để tải lại từ trang 1. */
  const [version, setVersion] = React.useState(0)
  const firstPage = useApiRequest(`notifications#${version}`, (signal) =>
    notificationsApi.list(
      { page: 1, pageSize: NOTIFICATIONS_PAGE_SIZE },
      signal
    )
  )
  const [more, setMore] = React.useState<{
    version: number
    page: number
    items: NotificationView[]
  } | null>(null)
  const [loadingMore, setLoadingMore] = React.useState(false)
  /** Đánh dấu đã đọc ngay trên màn, không chờ tải lại. */
  const [readIds, setReadIds] = React.useState<ReadonlySet<number>>(new Set())
  const [markingAll, setMarkingAll] = React.useState(false)

  const extra = more?.version === version ? more : null
  const items = firstPage.data
    ? [...firstPage.data.items, ...(extra?.items ?? [])].map((n) =>
        readIds.has(n.id) ? { ...n, isRead: true } : n
      )
    : []
  const total = firstPage.data?.total ?? 0
  const unread = firstPage.data
    ? Math.max(
        0,
        firstPage.data.unreadCount -
          items.filter((n) => readIds.has(n.id)).length
      )
    : 0

  async function loadMore() {
    const page = (extra?.page ?? 1) + 1
    setLoadingMore(true)
    try {
      const next = await notificationsApi.list({
        page,
        pageSize: NOTIFICATIONS_PAGE_SIZE,
      })
      const seen = new Set(items.map((n) => n.id))
      setMore({
        version,
        page,
        items: [
          ...(extra?.items ?? []),
          ...next.items.filter((n) => !seen.has(n.id)),
        ],
      })
    } catch (error) {
      notify(messageOf(error), { tone: "danger" })
    } finally {
      setLoadingMore(false)
    }
  }

  async function open(notice: NotificationView) {
    if (!notice.isRead) {
      setReadIds((prev) => new Set([...prev, notice.id]))
      notificationsApi
        .markRead(notice.id)
        .then(unreadChanged, (error) =>
          notify(messageOf(error), { tone: "danger" })
        )
    }
    if (notice.plantId !== null) router.push(plantDetailHref(notice.plantId))
  }

  async function markAll() {
    setMarkingAll(true)
    try {
      await notificationsApi.markAllRead()
      setReadIds(new Set())
      setVersion((v) => v + 1)
      unreadChanged()
    } catch (error) {
      notify(messageOf(error), { tone: "danger" })
    } finally {
      setMarkingAll(false)
    }
  }

  let content: React.ReactNode
  if (firstPage.error) {
    content = (
      <ErrorState
        message={firstPage.error.message}
        onRetry={firstPage.reload}
      />
    )
  } else if (!firstPage.data) {
    content = <NotificationsSkeleton />
  } else if (total === 0) {
    content = (
      <Card>
        <EmptyState
          illustration="notifications-empty"
          icon={Bell}
          message={T.EMPTY}
        />
      </Card>
    )
  } else {
    content = (
      <Card className="max-w-(--size-form) min-w-0 gap-2">
        {unread > 0 && (
          // Header card: một hành động bên phải (DS 7.8, DS 8).
          <div className="-mt-2 -me-2 flex justify-end">
            <Button variant="link" loading={markingAll} onClick={markAll}>
              {T.MARK_ALL}
            </Button>
          </div>
        )}
        <ul className="m-0 grid list-none divide-y divide-line-subtlest p-0">
          {items.map((notice) => (
            <li key={notice.id} className="py-2 first:pt-0 last:pb-0">
              {/* Nút lấn ra 8 mỗi bên để nền hover rộng hơn chữ; đường chia vẫn thẳng mép nội dung (U9). */}
              <button
                type="button"
                onClick={() => void open(notice)}
                className={cn(
                  "-mx-2 flex w-[calc(100%+--spacing(4))] cursor-pointer items-start gap-3 rounded-md px-2 py-2 text-left outline-none",
                  "transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover focus-visible:ring-focus-brand"
                )}
              >
                {/* Chấm chưa đọc 8 `bg-indicator-info` (M10); đã đọc thì chừa chỗ để thẳng hàng. */}
                <span
                  aria-hidden
                  className={cn(
                    "mt-2 size-2 shrink-0 rounded-full",
                    !notice.isRead && "bg-indicator-info"
                  )}
                />
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span
                    className={cn(
                      "type-title",
                      notice.isRead ? "font-normal text-fg-subtle" : "text-fg"
                    )}
                  >
                    {notice.title}
                  </span>
                  <span className="type-body text-fg-subtle">
                    {notice.content}
                  </span>
                  <span className="type-body text-fg-subtlest">
                    {formatDiagnosisTime(notice.createdAt)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {items.length < total && (
          <Button
            variant="tertiary-gray"
            className="mt-2 justify-self-center"
            loading={loadingMore}
            onClick={loadMore}
          >
            {T.LOAD_MORE}
          </Button>
        )}
      </Card>
    )
  }

  return <UserPageShell title={T.TITLE}>{content}</UserPageShell>
}

/** Khung chờ đúng hình (DS 7.15): card danh sách 4 mục. */
export function NotificationsSkeleton() {
  const T = useText(NOTIFICATIONS_TEXT)
  return (
    <Card
      role="status"
      aria-live="polite"
      className="max-w-(--size-form) gap-5"
    >
      <span className="sr-only">{T.LOADING}</span>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex gap-3" aria-hidden>
          <Skeleton className="mt-2 size-2 shrink-0 rounded-full" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      ))}
    </Card>
  )
}
