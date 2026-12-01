"use client"

import { UserPageShell } from "@/components/layout/page-shells"
import { AUTH_TEXT } from "@/lib/auth/messages"
import { useDocumentTitle, useText } from "@/lib/i18n"
import { ROUTES } from "@/lib/navigation"

import { ProfileView } from "./profile-view"

/**
 * S4 Hồ sơ, khuôn "Biểu mẫu" (DS2-14; design_system/screens/auth.md). Tách khỏi `page.tsx`
 * (Server Component, giữ `metadata`) để tiêu đề trang và tiêu đề tab theo ngôn ngữ (P4 song ngữ).
 */
export function ProfilePage() {
  const T = useText(AUTH_TEXT)
  useDocumentTitle(T.PROFILE)
  return (
    <UserPageShell title={T.PROFILE} backHref={ROUTES.home}>
      <ProfileView />
    </UserPageShell>
  )
}
