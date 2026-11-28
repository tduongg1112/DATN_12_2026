import Link from "next/link"
import { ChevronRight } from "lucide-react"

import { Logo } from "@/components/ds/logo"
import { Card } from "@/components/ui/card"

const LINKS = [
  ["/dev/design-check", "Thành phần Design system Web v2"],
  ["/dev/shells/user?layout=hero", "Khung khu người dùng · Tổng quan"],
  ["/dev/shells/user?layout=list", "Khung khu người dùng · Danh sách"],
  ["/dev/shells/user?layout=detail", "Khung khu người dùng · Chi tiết"],
  ["/dev/shells/admin", "Khung khu quản trị"],
  ["/dev/shells/form", "Khuôn Xác thực"],
] as const

export default function DevIndex() {
  return (
    <main className="grid min-h-dvh content-start gap-6 bg-canvas px-4 py-6 md:px-8">
      <Logo />
      <Card className="w-full max-w-xl">
        <h1 className="m-0 type-title">Trang kiểm tra (chỉ khi dev)</h1>
        <ul className="m-0 grid list-none p-0">
          {LINKS.map(([href, label]) => (
            <li key={href} className="border-t border-line-subtlest first:border-t-0">
              <Link
                href={href}
                className="-mx-2 flex min-h-12 items-center gap-2 rounded-md px-2 type-body text-fg outline-none transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-item-hover focus-visible:ring-focus-brand"
              >
                <span className="min-w-0 flex-1">{label}</span>
                <ChevronRight aria-hidden className="size-4 text-icon-subtle" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </main>
  )
}
