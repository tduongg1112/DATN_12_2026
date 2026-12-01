import { Suspense } from "react"
import type { Metadata } from "next"

import {
  LibraryListSkeleton,
  LibraryListView,
} from "@/components/library/library-list-view"
import { LibraryListShell } from "@/components/library/library-page-shells"
import { LIBRARY_TEXT } from "@/lib/library/text"

export const metadata: Metadata = { title: LIBRARY_TEXT.vi.SECTION_TITLE }

/**
 * S2 "Bệnh cây hay gặp" (Xem tất cả), khuôn "Danh sách" (design_system/screens/disease_library.md).
 * Bộ lọc đọc từ `?crop=&q=` nên bọc Suspense (Next 16). Khung trang ở `LibraryListShell` để
 * tiêu đề theo ngôn ngữ đang dùng; `metadata` giữ bản tiếng Việt cho HTML tĩnh.
 */
export default function Page() {
  return (
    <LibraryListShell>
      <Suspense fallback={<LibraryListSkeleton />}>
        <LibraryListView />
      </Suspense>
    </LibraryListShell>
  )
}
