import { Suspense } from "react"
import type { Metadata } from "next"

import {
  DiseaseDetailSkeleton,
  DiseaseDetailView,
} from "@/components/library/disease-detail-view"
import { DiseaseDetailShell } from "@/components/library/library-page-shells"
import { LIBRARY_TEXT } from "@/lib/library/text"

export const metadata: Metadata = { title: LIBRARY_TEXT.vi.DETAIL_TITLE }

/**
 * S3 Chi tiết bệnh `/library/detail?id=…`, khuôn "Chi tiết" (design_system/screens/disease_library.md).
 * Query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules mục 3). Nút quay
 * lại về trang trước trong app; mở thẳng bằng đường dẫn thì về "Xem tất cả". Thanh trên có
 * breadcrumb "Bệnh cây hay gặp › Thông tin bệnh" (DS 6.5 bản 2.1). Khung trang ở
 * `DiseaseDetailShell` để tiêu đề và breadcrumb theo ngôn ngữ đang dùng; `metadata` giữ bản
 * tiếng Việt cho HTML tĩnh.
 */
export default function Page() {
  return (
    <DiseaseDetailShell>
      <Suspense fallback={<DiseaseDetailSkeleton />}>
        <DiseaseDetailView />
      </Suspense>
    </DiseaseDetailShell>
  )
}
