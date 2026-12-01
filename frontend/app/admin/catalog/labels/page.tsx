import type { Metadata } from "next"

import { LabelsView } from "@/components/catalog/labels-view"
import { AdminPageShell } from "@/components/layout/page-shells"
import { CATALOG_TEXT } from "@/lib/catalog/text"

export const metadata: Metadata = { title: CATALOG_TEXT.vi.LABELS }

/**
 * S6 Nhãn mô hình `/admin/catalog/labels` (US-07; OQ-59). Page header do `LabelsView` vẽ vì mô
 * tả "{n} mã lớp" lấy từ API (bản 2.1).
 */
export default function Page() {
  return (
    <AdminPageShell>
      <LabelsView />
    </AdminPageShell>
  )
}
