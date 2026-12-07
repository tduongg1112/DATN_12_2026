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
 * Thẻ cây (BR-01; thẻ có ảnh DS 7.8 bản 2.1; design_system/screens/my_plants.md S1): card bấm
 * được, padding 12; ảnh đại diện 16:9 bo 8, tình trạng ở góc trái trên ảnh; phần chữ lùi vào
 * 4: tên cây L2 `type-section`, meta 14 `text-fg-subtlest` loại cây · ngày chẩn đoán gần nhất.
 * Không có dòng nhắc việc (P7: P1 không có dữ liệu nhắc việc).
 */
export function PlantCard({ plant }: { plant: PlantCardData }) {
  const T = useText(PLANTS_TEXT)
  const meta = [
    plant.crop.name,
    plant.lastDiagnosedAt &&
      T.LAST_DIAGNOSED(formatDate(plant.lastDiagnosedAt)),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Card
      interactive
      className="relative h-full gap-3 p-3 has-[a:focus-visible]:ring-focus-brand md:p-3"
    >
      <CoverImage
        src={plant.avatarUrl}
        alt=""
        iconSize={48}
        className="aspect-video rounded-md max-md:rounded-(--radius-m-thumb)"
      >
        {/* Đặt trên ảnh chỉ tag có nền riêng (DS 5.3). */}
        <HealthStatus
          status={plant.healthStatus}
          className="absolute top-3 left-3"
        />
      </CoverImage>
      <div className="grid gap-1 px-1 pb-1">
        <h2 className="m-0 truncate type-section text-fg">
          <Link href={plantDetailHref(plant.id)} className={STRETCHED_LINK}>
            {plant.name}
          </Link>
        </h2>
        <p className="m-0 type-body text-fg-subtlest">{meta}</p>
      </div>
    </Card>
  )
}
