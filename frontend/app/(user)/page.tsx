import type { Metadata } from "next"

import { UserPageShell } from "@/components/layout/page-shells"
import { HomeHighlights } from "@/components/library/home-highlights"

export const metadata: Metadata = { title: "Trang chủ" }

/**
 * Trang chủ, khuôn "Tổng quan" (DS 8). Chuyên mục "Bệnh cây hay gặp" của feature
 * disease_library (design_system/screens/disease_library.md S1); page header nằm trong
 * chuyên mục để ẩn cùng khi chưa có bệnh công khai (BR-10).
 */
export default function Page() {
  return (
    <UserPageShell>
      <HomeHighlights />
    </UserPageShell>
  )
}
