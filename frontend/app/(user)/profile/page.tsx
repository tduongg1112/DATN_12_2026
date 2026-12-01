import type { Metadata } from "next"

import { ProfilePage } from "@/components/profile/profile-page"
import { AUTH_TEXT } from "@/lib/auth/messages"

export const metadata: Metadata = { title: AUTH_TEXT.vi.PROFILE }

/** S4 Hồ sơ, khuôn "Biểu mẫu" (DS2-14; design_system/screens/auth.md). USER và ADMIN (OQ-22). */
export default function Page() {
  return <ProfilePage />
}
