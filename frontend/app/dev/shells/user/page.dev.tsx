"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Leaf, Plus } from "lucide-react"

import { HealthStatus } from "@/components/ds/health-status"
import { UserPageShell } from "@/components/layout/page-shells"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

/** Ba kiểu trang mẫu để xem khung (tiêu đề, nút quay lại, nút chính trên page header). */
type Sample = "hero" | "list" | "detail"

const TITLES: Record<Sample, string | undefined> = {
  hero: "Bệnh cây hay gặp",
  list: "Cây trồng của tôi",
  detail: "Luống cà chua",
}

function Preview() {
  const param = useSearchParams().get("layout")
  const layout: Sample =
    param === "list" || param === "detail" ? param : "hero"
  return (
    <UserPageShell
      title={TITLES[layout]}
      backHref={layout === "detail" ? "/dev" : undefined}
      breadcrumb={
        layout === "detail"
          ? [{ label: "Cây trồng của tôi", href: "/dev/shells/user?layout=list" }, { label: TITLES.detail ?? "Chi tiết" }]
          : undefined
      }
      actions={
        layout === "list" ? (
          <Button>
            <Plus aria-hidden />
            Thêm cây
          </Button>
        ) : undefined
      }
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Card key={i} className="flex-row items-center gap-3">
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-subtlest text-icon-brand"
            >
              <Leaf className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="m-0 type-title">Cây mẫu số {i + 1}</p>
              <p className="m-0 type-footnote text-fg-subtlest">
                Chẩn đoán gần nhất: hôm nay
              </p>
            </div>
            <HealthStatus status={i % 2 ? "HEALTHY" : "DISEASED"} />
          </Card>
        ))}
      </div>
      <p className="mt-6 type-body text-fg-subtle">
        Dòng cuối trang: phải nhìn thấy, không bị dock che.
      </p>
    </UserPageShell>
  )
}

/** Khung khu người dùng không qua RequireAuth, chỉ để xem bố cục khi dev. */
export default function UserShellPreview() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  )
}
