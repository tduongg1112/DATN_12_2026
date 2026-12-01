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
  defineTableColumns,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableColumnHeads,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, isApiError } from "@/lib/api"
import { catalogApi } from "@/lib/api/catalog"
import { CATALOG_TEXT, type CatalogText } from "@/lib/catalog/text"
import {
  formatCount,
  useDocumentTitle,
  useLocale,
  useText,
  type Localized,
} from "@/lib/i18n"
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
 * Cột bảng S4 (DS 7.10 bản 2.1, DS2-27; review v2.1 mục 5.7): tên, mã, mã lớp khoẻ mạnh trái;
 * số bệnh, trạng thái giữa; thao tác phải, tiêu đề ẩn.
 */
const cropColumns = (T: CatalogText) =>
  defineTableColumns([
    { key: "name", header: T.COL_CROP_NAME, align: "left" },
    { key: "code", header: T.COL_CODE, align: "left" },
    { key: "diseaseCount", header: T.COL_DISEASE_COUNT, align: "center" },
    { key: "healthy", header: T.COL_HEALTHY, align: "left" },
    { key: "status", header: T.COL_STATUS, align: "center" },
    {
      key: "actions",
      header: T.COL_ACTIONS,
      align: "right",
      srOnlyHeader: true,
    },
  ])
/** Tiêu đề cột theo ngôn ngữ; căn cột giống nhau ở mọi bản. */
const COLUMNS: Localized<ReturnType<typeof cropColumns>> = {
  vi: cropColumns(CATALOG_TEXT.vi),
  en: cropColumns(CATALOG_TEXT.en),
}
const COL = COLUMNS.vi.byKey

/**
 * S4 Danh mục loại cây (US-06; BR-11, 12; C4 2d, 3d1; design_system/screens/catalog.md): page
 * header + card chỉ có bảng (từ 1024) / danh sách thẻ (dưới 1024). Ảnh gộp vào cột "Tên"
 * (Dương chốt 27/11). Ẩn loại cây còn bệnh công khai thì hỏi xác nhận trước.
 */
export function CropListView() {
  const T = useText(CATALOG_TEXT)
  const errorText = useText(CLIENT_ERRORS)
  const columns = useText(COLUMNS)
  useDocumentTitle(T.CROPS)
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
      notify(isApiError(error) ? error.message : errorText.INTERNAL_ERROR, {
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
    body = <RowsSkeleton rows={5} variant="media" />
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
              <TableColumnHeads columns={columns.list} />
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
        description={
          list.data && list.data.length > 0
            ? T.TOTAL_CROPS(list.data.length)
            : undefined
        }
        actions={
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href={cropNewHref()} />}
          >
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
  const T = useText(CATALOG_TEXT)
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
  const T = useText(CATALOG_TEXT)
  return code ? (
    <span className="type-code text-fg-subtle">{code}</span>
  ) : (
    <span className="text-fg-subtlest">{T.UNASSIGNED}</span>
  )
}

/**
 * Một loại cây trong bảng (từ 1024): dòng có ảnh cao 72, ảnh 48 bo 8 và tên `type-title` trong
 * cột "Tên" (DS 7.10 bản 2.1).
 */
function CropRow(props: CropItemProps) {
  const locale = useLocale()
  const { crop } = props
  return (
    <TableRow clickable media className={LINK_ROW_CLASS}>
      <TableCell align={COL.name.align} className="w-full max-w-0 min-w-48">
        <div className="flex min-w-0 items-center gap-3">
          <CropImage crop={crop} className="size-12" />
          <Link
            href={cropEditHref(crop.id)}
            className={cn("truncate type-title text-fg", STRETCHED_LINK)}
          >
            {crop.name}
          </Link>
        </div>
      </TableCell>
      <TableCell align={COL.code.align} className="whitespace-nowrap">
        <span className="type-code text-fg-subtle">{crop.code}</span>
      </TableCell>
      <TableCell align={COL.diseaseCount.align} className="tabular-nums">
        {formatCount(crop.diseaseCount, locale)}
      </TableCell>
      <TableCell align={COL.healthy.align} className="whitespace-nowrap">
        <HealthyCode code={crop.healthyClassCode} />
      </TableCell>
      <TableCell align={COL.status.align} className="whitespace-nowrap">
        <CropStatusTag status={crop.status} />
      </TableCell>
      <TableCell align={COL.actions.align} className="w-px py-0 pr-2 pl-0">
        <RowActions {...props} />
      </TableCell>
    </TableRow>
  )
}

/** Một loại cây trong danh sách thẻ (dưới 1024). */
function CropListItem(props: CropItemProps) {
  const T = useText(CATALOG_TEXT)
  const locale = useLocale()
  const { crop } = props
  return (
    <li className={LIST_ITEM_CLASS}>
      <CropImage crop={crop} className="size-14" />
      <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <Link
            href={cropEditHref(crop.id)}
            className={cn(
              "min-w-0 truncate type-title text-fg",
              STRETCHED_LINK
            )}
          >
            {crop.name}
          </Link>
          <CropStatusTag status={crop.status} />
        </div>
        {/* Một dòng meta nối bằng "·" (screens/catalog.md S4 "Dưới 1024"). */}
        <p className="m-0 type-body [overflow-wrap:anywhere] text-fg-subtlest">
          {[
            crop.code,
            `${T.COL_DISEASE_COUNT} ${formatCount(crop.diseaseCount, locale)}`,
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
