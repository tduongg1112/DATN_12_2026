import { Suspense } from "react"
import type { Metadata } from "next"

import { ResultSkeleton } from "@/components/diagnosis/result-cards"
import {
  HistoryDetailHeader,
  HistoryDetailView,
} from "@/components/history/history-detail-view"
import { UserPageShell } from "@/components/layout/page-shells"
import { HISTORY_TEXT } from "@/lib/history/text"
import { ROUTES } from "@/lib/navigation"

export const metadata: Metadata = { title: HISTORY_TEXT.DETAIL_TITLE }

/**
 * S2 Chi tiết lần tra cứu `/history/detail?id=…` (khuôn Chi tiết, DS 6.6; design_system/
 * screens/history.md). Query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules
 * mục 3). Page header nằm trong `HistoryDetailView` vì mô tả "Tra cứu lúc …" phụ thuộc dữ liệu.
 * Thanh trên có breadcrumb "Lịch sử tra cứu › Chi tiết tra cứu" (DS 6.5 bản 2.1).
 */
export default function Page() {
  return (
    <UserPageShell
      breadcrumb={[
        { label: HISTORY_TEXT.PAGE_TITLE, href: ROUTES.history },
        { label: HISTORY_TEXT.DETAIL_TITLE },
      ]}
    >
      <Suspense
        fallback={
          <>
            <HistoryDetailHeader />
            <ResultSkeleton />
          </>
        }
      >
        <HistoryDetailView />
      </Suspense>
    </UserPageShell>
  )
}
