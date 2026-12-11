"use client"

import type * as React from "react"

import { UserPageShell } from "@/components/layout/page-shells"
import { useDocumentTitle, useText } from "@/lib/i18n"
import { LIBRARY_TEXT } from "@/lib/library/text"
import { ROUTES } from "@/lib/navigation"

/*
 * Khung trang của S2 và S3 với tiêu đề page header, breadcrumb và tiêu đề tab theo ngôn ngữ
 * đang dùng (feature `i18n`). `page.tsx` là Server Component nên không đọc được ngôn ngữ;
 * `metadata` ở đó giữ bản tiếng Việt cho HTML tĩnh, `useDocumentTitle` đặt lại ở client.
 */

/** S2 "Bệnh cây hay gặp" (Xem tất cả), khuôn "Danh sách". */
export function LibraryListShell({ children }: { children: React.ReactNode }) {
  const T = useText(LIBRARY_TEXT)
  useDocumentTitle(T.SECTION_TITLE)
  return <UserPageShell title={T.SECTION_TITLE}>{children}</UserPageShell>
}

/**
 * S3 Chi tiết bệnh, khuôn "Chi tiết". Nút quay lại tròn ở hàng tiêu đề trang về trang trước trong
 * app; mở thẳng bằng đường dẫn thì về "Xem tất cả". Dữ liệu breadcrumb "Bệnh cây hay gặp › Thông
 * tin bệnh" vẫn truyền cho khung nhưng v4 không vẽ breadcrumb (DS3-06).
 */
export function DiseaseDetailShell({
  children,
}: {
  children: React.ReactNode
}) {
  const T = useText(LIBRARY_TEXT)
  useDocumentTitle(T.DETAIL_TITLE)
  return (
    <UserPageShell
      title={T.DETAIL_TITLE}
      backHref={ROUTES.library}
      backBehavior="history"
      breadcrumb={[
        { label: T.SECTION_TITLE, href: ROUTES.library },
        { label: T.DETAIL_TITLE },
      ]}
    >
      {children}
    </UserPageShell>
  )
}
