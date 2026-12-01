import type { Metadata } from "next"

import { UserPageShell } from "@/components/layout/page-shells"
import { HomeView } from "@/components/library/home-view"

export const metadata: Metadata = { title: "Trang chủ" }

/**
 * Trang chủ tổng hợp, khuôn "Tổng quan" (DS 8 bản 2.1, hướng C, DS2-21; feature
 * disease_library, design_system/screens/disease_library.md S1). Không có page header: thẻ
 * `h1` là câu chính của hero.
 */
export default function Page() {
  return (
    <UserPageShell>
      <HomeView />
    </UserPageShell>
  )
}
