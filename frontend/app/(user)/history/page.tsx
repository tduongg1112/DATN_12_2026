import { Suspense } from "react"
import type { Metadata } from "next"

import {
  HistoryListFallback,
  HistoryListView,
} from "@/components/history/history-list-view"
import { HISTORY_TEXT } from "@/lib/history/text"

export const metadata: Metadata = { title: HISTORY_TEXT.vi.PAGE_TITLE }

/**
 * S1 Lịch sử tra cứu `/history` (UC03), khuôn Danh sách (DS 6.6; design_system/screens/
 * history.md; v4 Figma U4, M4). Bộ lọc nằm trên URL, đọc bằng `useSearchParams` nên bọc
 * `<Suspense>`. Khung trang do `HistoryListView` dựng để đặt nút "Chọn" ở hàng tiêu đề trang.
 * `metadata` giữ bản tiếng Việt cho HTML tĩnh; view client đặt lại tiêu đề tab theo ngôn ngữ
 * (`useDocumentTitle`).
 */
export default function Page() {
  return (
    <Suspense fallback={<HistoryListFallback />}>
      <HistoryListView />
    </Suspense>
  )
}
