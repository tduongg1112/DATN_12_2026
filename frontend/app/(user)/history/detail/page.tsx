import { Suspense } from "react"
import type { Metadata } from "next"

import { ResultSkeleton } from "@/components/diagnosis/result-cards"
import {
  HistoryDetailHeader,
  HistoryDetailShell,
  HistoryDetailView,
} from "@/components/history/history-detail-view"
import { HISTORY_TEXT } from "@/lib/history/text"

export const metadata: Metadata = { title: HISTORY_TEXT.vi.DETAIL_TITLE }

/**
 * S2 Chi tiết lần tra cứu `/history/detail?id=…` (khuôn Chi tiết, DS 6.6; design_system/
 * screens/history.md). Query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules
 * mục 3). Page header nằm trong `HistoryDetailView` vì mô tả "Tra cứu lúc …" phụ thuộc dữ liệu.
 * Thanh trên có breadcrumb "Lịch sử tra cứu › Chi tiết tra cứu" (DS 6.5 bản 2.1), dựng trong
 * `HistoryDetailShell` (client) để đổi theo ngôn ngữ.
 */
export default function Page() {
  return (
    <HistoryDetailShell>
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
    </HistoryDetailShell>
  )
}
