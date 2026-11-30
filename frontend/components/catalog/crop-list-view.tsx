"use client"

import * as React from "react"
import Link from "next/link"
import { Eye, EyeOff, Pencil } from "lucide-react"

import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import { CoverImage } from "@/components/ds/cover-image"
import { IconButton } from "@/components/ds/icon-button"
import { PageHeader } from "@/components/ds/page-header"
import { CropStatusTag } from "@/components/ds/publish-status"
import { ErrorState } from "@/components/ds/states"
import { notify } from "@/components/ds/toast"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { catalogApi } from "@/lib/api/catalog"
import { CATALOG_TEXT as T } from "@/lib/catalog/text"
import { cropEditHref, cropNewHref } from "@/lib/navigation"
import type { AdminCropItem } from "@/lib/types/catalog"
import { cn } from "@/lib/utils"

import {
  CardList,
  LINK_ROW_CLASS,
  LIST_ITEM_CLASS,
  RowsSkeleton,
  STRETCHED_LINK,
} from "./list-parts"

/**
 * S4 Danh mục loại cây (US-06; BR-11, 12; C4 2d, 3d1; design_system/screens/catalog.md): page
 * header + card chỉ có bảng (từ 1024) / danh sách thẻ (dưới 1024). Ảnh gộp vào cột "Tên"
 * (Dương chốt 27/11). Ẩn loại cây còn bệnh công khai thì hỏi xác nhận trước.
 */
export function CropListView() {
  const list = useApiRequest("admin-crops", (signal) =>
    catalogApi.crops(signal)
  )
  const [confirm, setConfirm] = React.useState<AdminCropItem | null>(null)
  const [busyId, setBusyId] = React.useState<number | null>(null)

  async function setStatus(crop: AdminCropItem) {
    const next = crop.status === "ACTIVE" ? "HIDDEN" : "ACTIVE"
    setBusyId(crop.id)
    try {
      await catalogApi.setCropStatus(crop.id, next)
      notify(next === "HIDDEN" ? T.CROP_HIDDEN : T.CROP_SHOWN, {
        tone: "success",
      })
      setConfirm(null)
      list.reload()
    } catch (error) {
      notify(isApiError(error) ? error.message : CLIENT_ERRORS.INTERNAL_ERROR, {
        tone: "danger",
      })
    } finally {
      setBusyId(null)
    }
  }

  function onToggle(crop: AdminCropItem) {
    // BR-12: chỉ hỏi khi còn bệnh đang công khai.
    if (crop.status === "ACTIVE" && crop.publishedDiseaseCount > 0) {
      setConfirm(crop)
    } else {
      void setStatus(crop)
    }
  }

  let body: React.ReactNode
  if (list.error) {
    body = null
  } else if (!list.data) {
    body = <RowsSkeleton rows={5} withImage />
  } else {
    const itemProps = (crop: AdminCropItem) => ({
      crop,
      busy: busyId === crop.id,
      onToggle: () => onToggle(crop),
    })
    body = (
      <>
        <div className="hidden lg:block">
          <Table framed={false}>
            <TableCaption>{T.CROPS}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>{T.COL_CROP_NAME}</TableHead>
                <TableHead>{T.COL_CODE}</TableHead>
                <TableHead className="text-right">
                  {T.COL_DISEASE_COUNT}
                </TableHead>
                <TableHead>{T.COL_HEALTHY}</TableHead>
                <TableHead>{T.COL_STATUS}</TableHead>
                <TableHead>
                  <span className="sr-only">{T.COL_ACTIONS}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.data.map((crop) => (
                <CropRow key={crop.id} {...itemProps(crop)} />
              ))}
            </TableBody>
          </Table>
        </div>
        <CardList until="lg">
          {list.data.map((crop) => (
            <CropListItem key={crop.id} {...itemProps(crop)} />
          ))}
        </CardList>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title={T.CROPS}
        actions={
          <Button nativeButton={false} render={<Link href={cropNewHref()} />}>
            {T.ADD_CROP}
          </Button>
        }
      />
      <Card className="min-w-0 gap-0 p-0 md:p-0">
        {list.error ? (
          // Lỗi tải nằm trong card (screens/catalog.md S4 "Trạng thái").
          <div className="p-4 md:p-6">
            <ErrorState message={list.error.message} onRetry={list.reload} />
          </div>
        ) : (
          <div className="min-w-0 overflow-hidden rounded-xl">{body}</div>
        )}
      </Card>

      {confirm && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setConfirm(null)}
          title={T.HIDE_CROP_TITLE(confirm.name)}
          description={T.HIDE_CROP_BODY(confirm.publishedDiseaseCount)}
          confirmLabel={T.HIDE_CROP}
          cancelLabel={T.CANCEL}
          confirmVariant="primary"
          busy={busyId === confirm.id}
          onConfirm={() => void setStatus(confirm)}
        />
      )}
    </>
  )
}

interface CropItemProps {
  crop: AdminCropItem
  busy: boolean
  onToggle: () => void
}

function RowActions({
  crop,
  busy,
  onToggle,
  large = false,
}: CropItemProps & {
  /** Danh sách thẻ dưới 1024: nút cỡ L (screens/catalog.md, DS 4.3). */
  large?: boolean
}) {
  return (
    <div className="relative z-10 flex justify-end gap-1">
      <IconButton
        size={large ? "icon-lg" : undefined}
        label={
          crop.status === "ACTIVE"
            ? T.HIDE_NAMED(crop.name)
            : T.SHOW_NAMED(crop.name)
        }
        loading={busy}
        onClick={onToggle}
      >
        {/* Đang gửi: spinner của nút thay icon. */}
        {busy ? null : crop.status === "ACTIVE" ? (
          <EyeOff aria-hidden />
        ) : (
          <Eye aria-hidden />
        )}
      </IconButton>
      <IconButton
        size={large ? "icon-lg" : undefined}
        label={T.EDIT_NAMED(crop.name)}
        href={cropEditHref(crop.id)}
      >
        <Pencil aria-hidden />
      </IconButton>
    </div>
  )
}

function HealthyCode({ code }: { code: string | null }) {
  return code ? (
    <span className="type-code text-fg-subtle">{code}</span>
  ) : (
    <span className="text-fg-subtlest">{T.UNASSIGNED}</span>
  )
}

/** Một loại cây trong bảng (từ 1024): dòng 52, ảnh 40 trong cột "Tên". */
function CropRow(props: CropItemProps) {
  const { crop } = props
  return (
    <TableRow clickable className={cn("h-13", LINK_ROW_CLASS)}>
      <TableCell className="w-full max-w-0 min-w-48">
        <div className="flex min-w-0 items-center gap-3">
          <CropImage crop={crop} className="size-10" />
          <Link
            href={cropEditHref(crop.id)}
            className={cn("truncate font-medium text-fg", STRETCHED_LINK)}
          >
            {crop.name}
          </Link>
        </div>
      </TableCell>
      <TableCell className="whitespace-nowrap">
        <span className="type-code text-fg-subtle">{crop.code}</span>
      </TableCell>
      <TableCell className="text-right tabular-nums">
        {crop.diseaseCount}
      </TableCell>
      <TableCell className="whitespace-nowrap">
        <HealthyCode code={crop.healthyClassCode} />
      </TableCell>
      <TableCell>
        <CropStatusTag status={crop.status} />
      </TableCell>
      <TableCell className="w-px py-0 pr-2 pl-0">
        <RowActions {...props} />
      </TableCell>
    </TableRow>
  )
}

/** Một loại cây trong danh sách thẻ (dưới 1024). */
function CropListItem(props: CropItemProps) {
  const { crop } = props
  return (
    <li className={LIST_ITEM_CLASS}>
      <CropImage crop={crop} className="size-14" />
      <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <Link
            href={cropEditHref(crop.id)}
            className={cn("min-w-0 truncate type-title text-fg", STRETCHED_LINK)}
          >
            {crop.name}
          </Link>
          <CropStatusTag status={crop.status} />
        </div>
        {/* Một dòng meta nối bằng "·" (screens/catalog.md S4 "Dưới 1024"). */}
        <p className="m-0 type-footnote [overflow-wrap:anywhere] text-fg-subtlest">
          {[
            crop.code,
            `${T.COL_DISEASE_COUNT} ${crop.diseaseCount}`,
            `${T.COL_HEALTHY} ${crop.healthyClassCode ?? T.UNASSIGNED}`,
          ].join(" · ")}
        </p>
      </div>
      <div className="-mr-2 shrink-0 self-center">
        <RowActions {...props} large />
      </div>
    </li>
  )
}

/** Ảnh loại cây bo 8; không có ảnh thì `CoverImage` hiện icon `Leaf`. */
function CropImage({
  crop,
  className,
}: {
  crop: AdminCropItem
  className: string
}) {
  return (
    <CoverImage
      src={crop.imageUrl}
      alt=""
      iconSize={20}
      className={cn("shrink-0 rounded-md", className)}
    />
  )
}
