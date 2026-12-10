"use client"

import Link from "next/link"

import { CoverImage } from "@/components/ds/cover-image"
import { HealthStatus } from "@/components/ds/health-status"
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
 * Thẻ cây (BR-01; design_system/screens/my_plants.md S1, v3 Figma U5, M5): card bấm được,
 * padding 12.
 * - Từ 768 (U5): ảnh đại diện 16:9 bo 16, tình trạng ở góc trái trên ảnh; dưới ảnh tên cây L2
 *   `type-section`, rồi một hàng meta 14 `text-fg-subtlest`: loại cây bên trái, "Chẩn đoán gần
 *   nhất: …" bên phải (hẹp thì xuống dòng).
 * - Dưới 768 (M5): thẻ ngang, ảnh vuông 84 bên trái; bên phải tình trạng, tên cây, loại cây và
 *   ngày chẩn đoán gần nhất mỗi thứ một dòng.
 * Không có dòng nhắc việc (P7: P1 không có dữ liệu nhắc việc).
 */
export function PlantCard({ plant }: { plant: PlantCardData }) {
  const T = useText(PLANTS_TEXT)
  const lastDiagnosed =
    plant.lastDiagnosedAt &&
    T.LAST_DIAGNOSED(formatDate(plant.lastDiagnosedAt))

  return (
    <Card
      interactive
      className="relative h-full flex-row items-center gap-3 p-3 has-[a:focus-visible]:ring-focus-brand md:flex-col md:items-stretch md:p-3"
    >
      <CoverImage
        src={plant.avatarUrl}
        alt=""
        iconSize={48}
        className="size-21 shrink-0 rounded-md md:aspect-video md:size-auto"
      >
        {/* Đặt trên ảnh chỉ tag có nền riêng (DS 5.3). */}
        <HealthStatus
          status={plant.healthStatus}
          className="absolute top-3 left-3 max-md:hidden"
        />
      </CoverImage>
      <div className="grid min-w-0 flex-1 gap-1 md:px-2 md:pb-1">
        <HealthStatus
          status={plant.healthStatus}
          className="mb-1 justify-self-start md:hidden"
        />
        <h2 className="m-0 truncate type-section text-fg">
          <Link href={plantDetailHref(plant.id)} className={STRETCHED_LINK}>
            {plant.name}
          </Link>
        </h2>
        <div className="flex min-w-0 flex-col type-body text-fg-subtlest md:flex-row md:flex-wrap md:justify-between md:gap-x-3">
          <span className="truncate">{plant.crop.name}</span>
          {lastDiagnosed && <span>{lastDiagnosed}</span>}
        </div>
      </div>
    </Card>
  )
}
