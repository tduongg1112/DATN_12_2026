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
 * mục 3). Hàng tiêu đề nằm trong `HistoryDetailView` vì mô tả "Tra cứu lúc …" phụ thuộc dữ liệu.
 * Khung trang dựng trong `HistoryDetailShell` (client) để tiêu đề tab đổi theo ngôn ngữ.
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
