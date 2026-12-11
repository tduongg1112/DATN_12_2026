"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Bell, type LucideIcon } from "lucide-react"

import { EmptyState, ErrorState } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { reminderIcon } from "@/components/plants/reminder-icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { notificationsApi } from "@/lib/api/notifications"
import { formatDiagnosisTime } from "@/lib/diagnosis/text"
import { pickText, useText } from "@/lib/i18n"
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
 * Danh sách thông báo trong panel của chuông (my_plants US-10; BR-17, BR-19; Dương yêu cầu 10/12:
 * thẻ trong cửa sổ bật ra, thay trang `/notifications`). Mới nhất trên; tải lại trang 1 mỗi lần
 * panel mở (component gắn lại khi mở). Bấm một thẻ: đánh dấu đã đọc, đóng panel, mở chi tiết cây
 * nếu thông báo gắn với lịch nhắc. Không có xoá thông báo (BR-17).
 *
 * Thẻ thông báo bản v4 (Figma U9, M11): khối bo 20 padding 16, cách nhau 8. Chưa đọc: nền trắng
 * mờ có bóng nhẹ, tiêu đề 15 weight 500, chấm Leaf 8 bên phải tiêu đề. Đã đọc: nền Moss 6%, tiêu
 * đề weight thường `text-fg-subtle`. Icon theo loại lịch nhắc trong ô tròn tint 40 (không gắn lịch
 * nhắc thì chuông); nội dung 14 `text-fg-subtle` đầy đủ không cắt; dòng meta 13 mờ: tên cây, chấm
 * tròn 3, thời gian.
 *
 * `renderTitle` vẽ tiêu đề của khung (tiêu đề popover hoặc sheet, để trình đọc màn hình đọc tên
 * khung) cùng hàng với "Đánh dấu tất cả đã đọc"; `onNavigate` đóng khung trước khi chuyển trang.
 */
export function NotificationsList({
  renderTitle,
  onNavigate,
  headerClassName,
  className,
}: {
  renderTitle: (title: string) => React.ReactNode
  onNavigate: () => void
  /** Lớp thêm cho hàng tiêu đề (vd padding khi khung không có padding). */
  headerClassName?: string
  /** Lớp thêm cho vùng danh sách (vd cuộn bên trong popover). */
  className?: string
}) {
  const T = useText(NOTIFICATIONS_TEXT)
  const router = useRouter()
  /** Tăng sau "Đánh dấu tất cả đã đọc" để tải lại từ trang 1. */
  const [version, setVersion] = React.useState(0)
  const firstPage = useApiRequest(`notifications-panel#${version}`, (signal) =>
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
  /** Đánh dấu đã đọc ngay trên panel, không chờ tải lại. */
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

  function open(notice: NotificationView) {
    if (!notice.isRead) {
      setReadIds((prev) => new Set([...prev, notice.id]))
      notificationsApi
        .markRead(notice.id)
        .then(unreadChanged, (error) =>
          notify(messageOf(error), { tone: "danger" })
        )
    }
    if (notice.plantId !== null) {
      onNavigate()
      router.push(plantDetailHref(notice.plantId))
    }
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
        className="bg-surface-sunken"
      />
    )
  } else if (!firstPage.data) {
    content = <NotificationsSkeleton />
  } else if (total === 0) {
    content = (
      <EmptyState
        illustration="notifications-empty"
        icon={Bell}
        message={T.EMPTY}
        size="sm"
      />
    )
  } else {
    content = (
      <>
        <ul className="m-0 grid list-none gap-2 p-0">
          {items.map((notice) => (
            <li key={notice.id}>
              <NotificationCard notice={notice} onOpen={open} />
            </li>
          ))}
        </ul>
        {items.length < total && (
          <Button
            variant="tertiary-gray"
            className="justify-self-center"
            loading={loadingMore}
            onClick={loadMore}
          >
            {T.LOAD_MORE}
          </Button>
        )}
      </>
    )
  }

  return (
    <>
      {/* Hàng đầu: tiêu đề khung + "Đánh dấu tất cả đã đọc" sát phải khi còn chưa đọc. */}
      <div
        className={cn(
          "flex min-h-10 items-center justify-between gap-2",
          headerClassName
        )}
      >
        {renderTitle(T.TITLE)}
        {unread > 0 && (
          <Button
            variant="link"
            className="-me-2 shrink-0"
            loading={markingAll}
            onClick={markAll}
          >
            {T.MARK_ALL}
          </Button>
        )}
      </div>
      <div className={cn("grid min-h-0 content-start gap-3", className)}>
        {content}
      </div>
    </>
  )
}

/**
 * Một thẻ thông báo: cả thẻ là nút (focus vòng brand). Chưa đọc nổi lên (nền trắng, bóng thẻ),
 * đã đọc chìm xuống (nền Moss 6%), như Figma U9.
 */
function NotificationCard({
  notice,
  onOpen,
}: {
  notice: NotificationView
  onOpen: (notice: NotificationView) => void
}) {
  const T = useText(NOTIFICATIONS_TEXT)
  return (
    <button
      type="button"
      onClick={() => onOpen(notice)}
      className={cn(
        "flex w-full cursor-pointer items-start gap-3 rounded-lg p-4 text-left outline-none",
        "transition-[background-color,box-shadow] duration-[var(--dur-fast)] ease-standard focus-visible:ring-focus-brand",
        notice.isRead
          ? "bg-item-hover hover:bg-neutral"
          : "bg-white/90 shadow-card hover:bg-white"
      )}
    >
      <NoticeIcon icon={reminderIcon(notice.reminderType)} />
      <span className="grid min-w-0 flex-1 gap-1">
        <span className="flex items-start gap-2">
          <span
            className={cn(
              "min-w-0 flex-1 type-body [overflow-wrap:anywhere]",
              notice.isRead ? "text-fg-subtle" : "font-medium text-fg"
            )}
          >
            {notice.title}
          </span>
          {!notice.isRead && (
            <>
              <span
                aria-hidden
                className="mt-2 size-2 shrink-0 rounded-full bg-icon-brand"
              />
              <span className="sr-only">{T.UNREAD}</span>
            </>
          )}
        </span>
        <span className="type-body-sm [overflow-wrap:anywhere] whitespace-pre-line text-fg-subtle">
          {notice.content}
        </span>
        <span className="flex flex-wrap items-center gap-x-2 type-footnote text-fg-subtlest">
          {notice.plantName && (
            <>
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {notice.plantName}
              </span>
              <span
                aria-hidden
                className="size-0.75 shrink-0 rounded-full bg-current"
              />
            </>
          )}
          <span className="type-num">
            {formatDiagnosisTime(notice.createdAt)}
          </span>
        </span>
      </span>
    </button>
  )
}

/** Icon 20 của thẻ thông báo trong ô tròn tint 40, icon màu Moss (Figma U9). */
function NoticeIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span
      aria-hidden
      className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-subtle text-fg"
    >
      <Icon className="size-5" />
    </span>
  )
}

/** Khung chờ đúng hình (DS 7.15): 3 thẻ như thẻ đã đọc. */
function NotificationsSkeleton() {
  const T = useText(NOTIFICATIONS_TEXT)
  return (
    <div role="status" aria-live="polite" className="grid gap-2">
      <span className="sr-only">{T.LOADING}</span>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          aria-hidden
          className="flex gap-3 rounded-lg bg-item-hover p-4"
        >
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      ))}
    </div>
  )
}
