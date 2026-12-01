import { Suspense } from "react"
import type { Metadata } from "next"

import {
  DiagnosisResultView,
  ResultPageHeader,
} from "@/components/diagnosis/diagnosis-result-view"
import { ResultSkeleton } from "@/components/diagnosis/result-cards"
import { UserPageShell } from "@/components/layout/page-shells"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { ROUTES } from "@/lib/navigation"

export const metadata: Metadata = { title: DIAGNOSIS_TEXT.RESULT_TITLE }

/**
 * S5 Kết quả `/diagnose/result?id=…` (khuôn Chi tiết, DS 6.6; design_system/screens/
 * diagnosis.md). Query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules mục 3).
 * Page header nằm trong `DiagnosisResultView` vì mô tả "Tra cứu lúc …" phụ thuộc dữ liệu. Thanh
 * trên có breadcrumb "Chẩn đoán › Kết quả chẩn đoán" (DS 6.5 bản 2.1).
 */
export default function Page() {
  return (
    <UserPageShell
      breadcrumb={[
        { label: DIAGNOSIS_TEXT.PAGE_TITLE, href: ROUTES.diagnose },
        { label: DIAGNOSIS_TEXT.RESULT_TITLE },
      ]}
    >
      <Suspense
        fallback={
          <>
            <ResultPageHeader />
            <ResultSkeleton />
          </>
        }
      >
        <DiagnosisResultView />
      </Suspense>
    </UserPageShell>
  )
}
