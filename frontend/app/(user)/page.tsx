import type { Metadata } from "next"

import { UserPageShell } from "@/components/layout/page-shells"
import { HomeView } from "@/components/library/home-view"
import { HOME_TEXT } from "@/lib/library/text"

export const metadata: Metadata = { title: HOME_TEXT.vi.PAGE_TITLE }

/**
 * Trang chủ tổng hợp, khuôn "Tổng quan" (DS 8 bản 2.1, hướng C, DS2-21; feature
 * disease_library, design_system/screens/disease_library.md S1). Không có page header: thẻ
 * `h1` là câu chính của hero. `metadata` giữ bản tiếng Việt cho HTML tĩnh, `HomeView` đặt lại
 * tiêu đề tab theo ngôn ngữ đang dùng. Dưới 768 nền sage (khuôn "Trung tâm" của bộ mobile, DS2-33).
 */
export default function Page() {
  return (
    <UserPageShell tone="hero">
      <HomeView />
    </UserPageShell>
  )
}
