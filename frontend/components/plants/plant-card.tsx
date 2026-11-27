import Link from "next/link"

import { CoverImage } from "@/components/ds/cover-image"
import { HealthStatus } from "@/components/ds/health-status"
import { Card } from "@/components/ui/card"
import { plantDetailHref } from "@/lib/navigation"
import { formatDate, PLANTS_TEXT as T } from "@/lib/plants/text"
import type { PlantCard as PlantCardData } from "@/lib/types/plants"

/**
 * Liên kết đặt ở tên cây và phủ cả thẻ bằng `::after` (khối cha `relative`): cả thẻ bấm
 * được, trình đọc màn hình chỉ đọc tên cây. Focus bàn phím vẽ vòng trên thẻ.
 */
const STRETCHED_LINK =
  "outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"

/**
 * Thẻ cây (BR-01; thẻ có ảnh DS 7.8; design_system/screens/my_plants.md S1): card bấm được,
 * padding 16; ảnh đại diện 16:9 bo 8, tình trạng ở góc trái trên ảnh; tên `type-title`;
 * dòng meta loại cây · ngày chẩn đoán gần nhất.
 */
export function PlantCard({ plant }: { plant: PlantCardData }) {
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
      className="relative h-full gap-2 p-4 md:p-4 has-[a:focus-visible]:ring-focus-brand"
    >
      <CoverImage
        src={plant.avatarUrl}
        alt=""
        iconSize={48}
        className="mb-2 aspect-video rounded-md"
      >
        {/* Đặt trên ảnh chỉ tag có nền riêng (DS 5.3). */}
        <HealthStatus
          status={plant.healthStatus}
          className="absolute top-3 left-3"
        />
      </CoverImage>
      <h2 className="m-0 truncate type-title text-fg">
        <Link href={plantDetailHref(plant.id)} className={STRETCHED_LINK}>
          {plant.name}
        </Link>
      </h2>
      <p className="m-0 type-footnote text-fg-subtlest">{meta}</p>
    </Card>
  )
}
