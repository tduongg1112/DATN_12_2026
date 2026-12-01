import { Suspense } from "react"
import type { Metadata } from "next"

import { LoginView } from "@/components/auth/login-view"
import { PageSkeleton } from "@/components/ds/states"
import { AUTH_TEXT } from "@/lib/auth/messages"

export const metadata: Metadata = { title: AUTH_TEXT.vi.LOGIN }

/** S1 (design_system/screens/auth.md). Đọc `?next=`, `?error=` nên bọc Suspense (Next 16). */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LoginView />
    </Suspense>
  )
}
