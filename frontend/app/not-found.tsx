import { SearchX } from "lucide-react"

import { EmptyState } from "@/components/ds/states"

/**
 * Trang không tồn tại (design_system/screens/auth.md "Màn dùng chung"): nền `canvas`,
 * `EmptyState` cả trang với minh hoạ `not-found.png` 160 (DS 7.14, 5.2).
 */
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-4">
      <EmptyState
        size="page"
        illustration="not-found"
        icon={SearchX}
        message="Không tìm thấy trang."
        action={{ label: "Về trang chủ", href: "/" }}
      />
    </main>
  )
}
