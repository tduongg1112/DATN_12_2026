import type { Metadata } from "next"

import { DiagnosisResultPage } from "@/components/diagnosis/diagnosis-result-view"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"

/** Bản tiếng Việt cho HTML tĩnh; ở client `DiagnosisResultPage` đặt lại theo ngôn ngữ đang dùng. */
export const metadata: Metadata = { title: DIAGNOSIS_TEXT.vi.RESULT_TITLE }

/**
 * S5 Kết quả `/diagnose/result?id=…` (khuôn Chi tiết, DS 6.6; design_system/screens/
 * diagnosis.md). Query string thay cho `[id]` để build được bản tĩnh (fe-coding-rules mục 3).
 * Khung trang, breadcrumb "Chẩn đoán › Kết quả chẩn đoán" (DS 6.5 bản 2.1) và `<Suspense>`
 * nằm trong `DiagnosisResultPage` để chữ đổi theo ngôn ngữ đang dùng.
 */
export default function Page() {
  return <DiagnosisResultPage />
}
