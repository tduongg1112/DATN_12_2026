import type { Metadata } from "next"

import { DiagnosePage } from "@/components/diagnosis/diagnose-flow"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"

/** Bản tiếng Việt cho HTML tĩnh; ở client `DiagnosePage` đặt lại theo ngôn ngữ đang dùng. */
export const metadata: Metadata = { title: DIAGNOSIS_TEXT.vi.PAGE_TITLE }

/**
 * Chẩn đoán `/diagnose` (UC02), khuôn Tác vụ (DS 6.6; design_system/screens/diagnosis.md
 * S1 → S4). Khung trang, page header và `<Suspense>` (cho `?cropId=`) nằm trong `DiagnosePage`
 * để chữ đổi theo ngôn ngữ đang dùng.
 */
export default function Page() {
  return <DiagnosePage />
}
