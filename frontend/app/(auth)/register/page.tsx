import { Suspense } from "react"
import type { Metadata } from "next"

import { RegisterView } from "@/components/auth/register-view"
import { PageSkeleton } from "@/components/ds/states"
import { AUTH_TEXT } from "@/lib/auth/messages"

export const metadata: Metadata = { title: AUTH_TEXT.vi.CREATE_ACCOUNT }

/** S2 (design_system/screens/auth.md). Đọc `?next=` nên bọc Suspense (Next 16). */
export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RegisterView />
    </Suspense>
  )
}
