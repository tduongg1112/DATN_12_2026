"use client"

import { UserPageShell } from "@/components/layout/page-shells"
import { AUTH_TEXT } from "@/lib/auth/messages"
import { useDocumentTitle, useText } from "@/lib/i18n"
import { ROUTES } from "@/lib/navigation"

import { ProfileView } from "./profile-view"

/**
 * S4 Hồ sơ (design_system/screens/auth.md; bản v4 Figma U10, M12): hàng tiêu đề có nút quay lại,
 * dưới là hai thẻ form (`ProfileView`). Tách khỏi `page.tsx` (Server Component, giữ `metadata`)
 * để tiêu đề trang và tiêu đề tab theo ngôn ngữ (P4 song ngữ).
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
