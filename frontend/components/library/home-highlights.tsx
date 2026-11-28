"use client"

import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"

import { PageHeader } from "@/components/ds/page-header"
import { EmptyState, ErrorState } from "@/components/ds/states"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useApiRequest } from "@/hooks/use-api-request"
import { libraryApi } from "@/lib/api/library"
import { HOME_CARD_COUNT, LIBRARY_TEXT } from "@/lib/library/text"
import { ROUTES } from "@/lib/navigation"

import { DiseaseCard } from "./disease-card"

const TITLE_ID = "home-diseases-title"

/**
 * S1 Trang chủ, chuyên mục "Bệnh cây hay gặp" (design_system/screens/disease_library.md;
 * US-01; BR-02, 03, 04, 08, 10). Khuôn Tổng quan (DS 8): page header + lưới 7 + 5, thẻ đầu
 * lớn bên trái, các bệnh còn lại dạng danh sách bên phải.
 */
export function HomeHighlights() {
  const { data, error, reload } = useApiRequest("home-diseases", (signal) =>
    libraryApi.diseases({ page: 1, pageSize: HOME_CARD_COUNT }, signal)
  )

  if (error) return <ErrorState message={error.message} onRetry={reload} />
  if (!data) return <HomeHighlightsSkeleton />

  // BR-10: chưa có bệnh công khai thì ẩn chuyên mục (cả page header); trang còn trống nên
  // hiện trạng thái rỗng kèm lối sang chẩn đoán (OQ-38).
  if (data.total === 0 || data.items.length === 0) {
    return (
      <Card>
        <EmptyState
          illustration="library-empty"
          icon={BookOpen}
          message={LIBRARY_TEXT.HOME_EMPTY}
          action={{
            label: LIBRARY_TEXT.DIAGNOSE_BY_IMAGE,
            href: ROUTES.diagnose,
          }}
        />
      </Card>
    )
  }

  const [first, ...rest] = data.items
  return (
    <section aria-labelledby={TITLE_ID}>
      <PageHeader
        title={<span id={TITLE_ID}>{LIBRARY_TEXT.SECTION_TITLE}</span>}
        actions={
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href={ROUTES.library} />}
          >
            {LIBRARY_TEXT.SEE_ALL}
            <ArrowRight className="size-4" aria-hidden />
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
        <DiseaseCard disease={first} variant="feature" className="lg:col-span-7" />
        {rest.length > 0 && (
          <Card className="lg:col-span-5">
            <ul className="m-0 grid list-none p-0">
              {rest.map((disease) => (
                <li
                  key={disease.id}
                  className="border-t border-line-subtlest py-2 first:border-t-0 first:pt-0 last:pb-0"
                >
                  <DiseaseCard disease={disease} variant="row" />
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </section>
  )
}

/** Khung chờ đúng hình: dòng tiêu đề, thẻ lớn và 3 mục danh sách (DS 7.15). */
function HomeHighlightsSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Đang tải</span>
      <Skeleton className="mb-4 h-8 w-64 max-w-full md:mb-6" />
      <div className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
        <Card className="gap-3 p-4 md:p-4 lg:col-span-7">
          <Skeleton className="aspect-video rounded-md" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-4 w-full" />
        </Card>
        <Card className="lg:col-span-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-14 shrink-0" />
              <div className="grid flex-1 content-start gap-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}
