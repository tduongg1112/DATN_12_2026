"use client"

import Link from "next/link"
import { ChevronRight, Sprout } from "lucide-react"

import { CoverImage } from "@/components/ds/cover-image"
import { HealthStatus } from "@/components/ds/health-status"
import { Tag } from "@/components/ds/status-tag"
import { Card } from "@/components/ui/card"
import { useText } from "@/lib/i18n"
import { plantDetailHref } from "@/lib/navigation"
import { formatDate, PLANTS_TEXT } from "@/lib/plants/text"
import type { PlantCard as PlantCardData } from "@/lib/types/plants"

/**
 * Liên kết đặt ở tên cây và phủ cả thẻ bằng `::after` (khối cha `relative`): cả thẻ bấm
 * được, trình đọc màn hình chỉ đọc tên cây. Focus bàn phím vẽ vòng trên thẻ.
 */
const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"

/**
 * Thẻ cây (BR-01; design_system/screens/my_plants.md S1; v4 Figma U5, M5): thẻ sáng bo 24, bấm
 * được, padding 12.
 * - Từ 768 (U5): ảnh đại diện 16:10 bo 16 phủ đầu thẻ, tình trạng ở góc trái trên ảnh. Dưới ảnh
 *   (lùi vào 8): tên cây 18 medium `type-subsection` cạnh ô tròn mũi tên (chỉ để nhìn, cả thẻ là
 *   liên kết); rồi một hàng: loại cây dạng tag tint bên trái, "Chẩn đoán gần nhất: …" bên phải
 *   (hẹp thì xuống dòng).
 * - Dưới 768 (M5): thẻ ngang, ảnh vuông 88 bo 16 bên trái; bên phải tình trạng, tên cây, loại cây
 *   và ngày chẩn đoán gần nhất mỗi thứ một dòng.
 * Không có dòng nhắc việc (P7: P1 không có dữ liệu nhắc việc).
 */
export function PlantCard({ plant }: { plant: PlantCardData }) {
  const T = useText(PLANTS_TEXT)
  const lastDiagnosed =
    plant.lastDiagnosedAt && T.LAST_DIAGNOSED(formatDate(plant.lastDiagnosedAt))

  return (
    <Card
      interactive
      className="relative h-full flex-row items-center gap-4 p-3 has-[a:focus-visible]:ring-focus-brand md:flex-col md:items-stretch md:gap-0 md:p-3"
    >
      <CoverImage
        src={plant.avatarUrl}
        alt=""
        iconSize={48}
        className="size-22 shrink-0 rounded-md md:aspect-[16/10] md:size-auto"
      >
        {/* Đặt trên ảnh chỉ tag có nền riêng (DS 5.3). */}
        <HealthStatus
          status={plant.healthStatus}
          className="absolute top-3 left-3 max-md:hidden"
        />
      </CoverImage>
      <div className="grid min-w-0 flex-1 gap-1 md:gap-3 md:px-2 md:pt-4 md:pb-1">
        <HealthStatus
          status={plant.healthStatus}
          className="mb-1 justify-self-start md:hidden"
        />
        <div className="flex min-w-0 items-center gap-3">
          <h2 className="m-0 min-w-0 flex-1 truncate type-subsection text-fg">
            <Link href={plantDetailHref(plant.id)} className={STRETCHED_LINK}>
              {plant.name}
            </Link>
          </h2>
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-full border border-line-subtle bg-white/60 text-icon max-md:hidden"
          >
            <ChevronRight className="size-4" />
          </span>
        </div>
        <div className="flex min-w-0 flex-col type-body-sm text-fg-subtlest md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-3 md:gap-y-2">
          <span className="truncate md:hidden">{plant.crop.name}</span>
          <Tag className="max-md:hidden">
            <span className="inline-flex items-center gap-1.5">
              <Sprout aria-hidden className="size-3.5 shrink-0" />
              {plant.crop.name}
            </span>
          </Tag>
          {lastDiagnosed && <span>{lastDiagnosed}</span>}
        </div>
      </div>
    </Card>
  )
}
