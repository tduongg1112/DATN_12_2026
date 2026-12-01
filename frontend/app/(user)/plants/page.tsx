import type { Metadata } from "next"

import { UserPageShell } from "@/components/layout/page-shells"
import { PlantsListView } from "@/components/plants/plants-list-view"
import { PLANTS_TEXT } from "@/lib/plants/text"

export const metadata: Metadata = { title: PLANTS_TEXT.vi.PAGE_TITLE }

/**
 * S1 Cây trồng của tôi `/plants` (UC04), khuôn Danh sách (DS 6.6; design_system/screens/
 * my_plants.md). Page header do `PlantsListView` vẽ (nút "Thêm cây" ẩn khi chưa có cây).
 */
export default function Page() {
  return (
    <UserPageShell>
      <PlantsListView />
    </UserPageShell>
  )
}
