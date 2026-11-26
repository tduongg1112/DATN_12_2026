import { Suspense } from "react"
import type { Metadata } from "next"

import { ResultSkeleton } from "@/components/diagnosis/result-cards"
import {
  HistoryDetailHeader,
  HistoryDetailView,
} from "@/components/history/history-detail-view"
import { UserPageShell } from "@/components/layout/page-shells"
import { HISTORY_TEXT } from "@/lib/history/text"

export const metadata: Metadata = { title: HISTORY_TEXT.DETAIL_TITLE }

/**
 * S2 Chi tiết lần tra cứu `/history/detail?id=…` (khuôn Chi tiết, DS 6.6; design_system/
 * screens/history.md). Query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules
 * mục 3). Page header nằm trong `HistoryDetailView` vì hàng nút phụ thuộc dạng kết quả.
 */
export default function Page() {
  return (
    <UserPageShell>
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
