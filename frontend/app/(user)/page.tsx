import type { Metadata } from "next"

import { UserPageShell } from "@/components/layout/page-shells"
import { HomeView } from "@/components/library/home-view"
import { HOME_TEXT } from "@/lib/library/text"

export const metadata: Metadata = { title: HOME_TEXT.vi.PAGE_TITLE }

/**
 * Trang chủ (feature disease_library, design_system/screens/disease_library.md S1; bố cục v4
 * theo Figma U1, M1). `HomeView` tự vẽ hàng tiêu đề trang "Trang chủ" (DS4-08) theo ngôn ngữ đang
 * dùng và đặt lại tiêu đề tab; `metadata` giữ bản tiếng Việt cho HTML tĩnh.
 */
export default function Page() {
  return (
    <UserPageShell>
      <HomeView />
    </UserPageShell>
  )
}
