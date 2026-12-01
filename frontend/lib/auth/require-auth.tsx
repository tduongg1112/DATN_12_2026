"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ShieldAlert } from "lucide-react"

import { EmptyState, PageSkeleton } from "@/components/ds/states"
import { ROUTES } from "@/lib/navigation"
import type { Role } from "@/lib/types/domain"

import { useAuth } from "./auth-provider"
import { loginUrl } from "./redirect"
import { UI_TEXT, useText } from "@/lib/i18n"

/** ADMIN kế thừa quyền của USER (OQ-22), khớp RolesGuard ở backend. */
function hasRole(role: Role, allowed: readonly Role[]): boolean {
  return (
    allowed.includes(role) || (role === "ADMIN" && allowed.includes("USER"))
  )
}

interface RequireAuthProps {
  children: React.ReactNode
  roles?: readonly Role[]
}

/**
 * Bảo vệ route phía client (fe-coding-rules mục 3, 4; specs_auth BR-01).
 * Chưa đăng nhập: chuyển tới màn đăng nhập, nhớ trang định vào.
 */
export function RequireAuth({ children, roles = ["USER"] }: RequireAuthProps) {
  const ui = useText(UI_TEXT)
  const { status, user, signedOut } = useAuth()
  const router = useRouter()

  React.useEffect(() => {
    if (status === "anonymous") {
      // Vừa đăng xuất: về màn đăng nhập, không nhớ trang cũ (BR-12).
      // Đọc từ window để không phải bọc Suspense cho useSearchParams.
      router.replace(
        signedOut
          ? ROUTES.login
          : loginUrl(window.location.pathname + window.location.search)
      )
    }
  }, [status, signedOut, router])

  // Màn chờ và màn không có quyền (design_system/screens/auth.md "Màn dùng chung"), nền `canvas`.
  if (status !== "authenticated" || !user) {
    return (
      <div className="min-h-dvh bg-canvas px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <div className="mx-auto w-full max-w-(--size-container)">
          <PageSkeleton label={ui.CHECKING_SESSION} />
        </div>
      </div>
    )
  }

  if (!hasRole(user.role, roles)) {
    return (
      <main className="grid min-h-dvh place-items-center bg-canvas px-4">
        {/* DS 5.2 không có minh hoạ riêng: dùng phương án dự phòng (icon trong ô tròn 64). */}
        <EmptyState
          size="page"
          icon={ShieldAlert}
          message={ui.NO_ACCESS}
          action={{ label: ui.GO_HOME, href: ROUTES.home }}
        />
      </main>
    )
  }

  return <>{children}</>
}
