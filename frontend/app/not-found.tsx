import { SearchX } from "lucide-react"

import { EmptyState } from "@/components/ds/states"
import { RequireAuth } from "@/lib/auth"

/**
 * Trang không tồn tại (design_system/screens/auth.md "Màn dùng chung"): nền `canvas`,
 * `EmptyState` cả trang với minh hoạ `not-found.png` 160 (DS 7.14, 5.2).
 * Chưa đăng nhập thì chuyển tới màn đăng nhập như mọi đường dẫn khác (specs_auth BR-01,
 * Dương chốt 29/11); USER và ADMIN đều xem được trang này.
 */
export default function NotFound() {
  return (
    <RequireAuth>
      <main className="grid min-h-dvh place-items-center bg-canvas px-4">
        <EmptyState
          size="page"
          illustration="not-found"
          icon={SearchX}
          message="Không tìm thấy trang."
          action={{ label: "Về trang chủ", href: "/" }}
        />
      </main>
    </RequireAuth>
  )
}
