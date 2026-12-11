"use client"

import * as React from "react"
import Link from "next/link"
import { Eye, EyeOff, Pencil, Plus } from "lucide-react"

import { ConfirmDialog } from "@/components/ds/confirm-dialog"
import { CoverImage } from "@/components/ds/cover-image"
import { IconButton } from "@/components/ds/icon-button"
import { PageHeader } from "@/components/ds/page-header"
import { CropStatusTag } from "@/components/ds/publish-status"
import { EmptyState, ErrorState } from "@/components/ds/states"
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
  CardListSkeleton,
  LINK_ROW_CLASS,
  LIST_ITEM_CLASS,
  RowsSkeleton,
  STRETCHED_LINK,
  TABLE_CARD_CLASS,
  TABLE_HEAD_CLASS,
} from "./list-parts"

/**
 * Cột bảng S4 (DS 7.10 bản 2.1, DS2-27; review v2.1 mục 5.7): tên, mã, mã lớp khoẻ mạnh trái;
 * số bệnh, trạng thái giữa; thao tác phải, tiêu đề ẩn.
 */
const cropColumns = (T: CatalogText) =>
  defineTableColumns([
    { key: "name", header: T.COL_CROP_NAME, align: "left" },
    { key: "code", header: T.COL_CODE, align: "left" },
    { key: "diseaseCount", header: T.COL_DISEASE_COUNT, align: "right" },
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
 * S4 Danh mục loại cây (US-06; BR-11, 12; C4 2d, 3d1; design_system/screens/catalog.md; v4
 * Figma D5, MA3): page header + thẻ bảng bo 28, tiêu đề cột trong suốt (từ 1024) / các thẻ loại
 * cây trên nền trang (dưới 1024). Ảnh gộp vào cột "Tên" (Dương chốt 27/11). Ẩn loại cây còn bệnh
 * công khai thì hỏi xác nhận trước (D9, nút xác nhận giữ kiểu của code).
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

  /** `table`: trong thẻ bảng (từ 1024); `cards`: thẻ trên nền trang (dưới 1024). */
  let table: React.ReactNode
  let cards: React.ReactNode
  if (list.error) {
    table = null
  } else if (!list.data) {
    table = <RowsSkeleton rows={5} variant="media" />
    cards = <CardListSkeleton until="lg" rows={5} media />
  } else if (list.data.length === 0) {
    const empty = (
      <EmptyState
        illustration="plants-empty"
        message={T.NO_MATCH}
        action={{ label: T.ADD_CROP, href: cropNewHref() }}
      />
    )
    table = empty
    cards = <Card>{empty}</Card>
  } else {
    const itemProps = (crop: AdminCropItem) => ({
      crop,
      busy: busyId === crop.id,
      onToggle: () => onToggle(crop),
    })
    table = (
      <Table framed={false}>
        <TableCaption>{T.CROPS}</TableCaption>
        <TableHeader className={TABLE_HEAD_CLASS}>
          <TableColumnHeads columns={columns.list} />
        </TableHeader>
        <TableBody>
          {list.data.map((crop) => (
            <CropRow key={crop.id} {...itemProps(crop)} />
          ))}
        </TableBody>
      </Table>
    )
    cards = (
      <CardList until="lg">
        {list.data.map((crop) => (
          <CropListItem key={crop.id} {...itemProps(crop)} />
        ))}
      </CardList>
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
          // Dưới 768 nút chính rộng hết hàng (v4 MA3).
          <Button
            className="max-md:w-full"
            nativeButton={false}
            render={<Link href={cropNewHref()} />}
          >
            <Plus aria-hidden />
            {T.ADD_CROP}
          </Button>
        }
      />
      {list.error ? (
        // Lỗi tải ở chỗ của bảng (screens/catalog.md S4); `ErrorState` tự là một card.
        <ErrorState message={list.error.message} onRetry={list.reload} />
      ) : (
        <>
          <Card className={cn(TABLE_CARD_CLASS, "max-lg:hidden")}>{table}</Card>
          {cards}
        </>
      )}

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

/** "Ẩn" / "Hiện" và "Chỉnh sửa": nút Text trong bảng, nút tròn Secondary Gray trên thẻ (MA3). */
function RowActions({
  crop,
  busy,
  onToggle,
  inCard = false,
}: CropItemProps & { inCard?: boolean }) {
  const T = useText(CATALOG_TEXT)
  const variant = inCard ? "secondary-gray" : undefined
  return (
    <div className="relative z-10 flex justify-end gap-2">
      <IconButton
        variant={variant}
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
        variant={variant}
        label={T.EDIT_NAMED(crop.name)}
        href={cropEditHref(crop.id)}
      >
        <Pencil aria-hidden />
      </IconButton>
    </div>
  )
}

/** Mã lớp khoẻ mạnh `type-body-sm` (v4 D5: chữ thường, không còn mono); chưa gán thì mờ. */
function HealthyCode({
  code,
  className,
}: {
  code: string | null
  className?: string
}) {
  const T = useText(CATALOG_TEXT)
  return code ? (
    <span className={cn("type-body-sm text-fg", className)}>{code}</span>
  ) : (
    <span className="type-body-sm text-fg-subtlest">{T.UNASSIGNED}</span>
  )
}

/**
 * Một loại cây trong bảng (từ 1024; v4 D5): dòng có ảnh cao 72, ảnh 48 bo 16 và tên `type-body
 * font-medium` trong cột "Tên"; mã, mã lớp khoẻ mạnh `type-body-sm`; số bệnh `type-num`.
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
            className={cn(
              "truncate type-body font-medium text-fg",
              STRETCHED_LINK
            )}
          >
            {crop.name}
          </Link>
        </div>
      </TableCell>
      <TableCell align={COL.code.align} className="whitespace-nowrap">
        <span className="type-body-sm text-fg">{crop.code}</span>
      </TableCell>
      <TableCell align={COL.diseaseCount.align} className="type-num">
        {formatCount(crop.diseaseCount, locale)}
      </TableCell>
      <TableCell align={COL.healthy.align} className="whitespace-nowrap">
        <HealthyCode code={crop.healthyClassCode} />
      </TableCell>
      <TableCell align={COL.status.align} className="whitespace-nowrap">
        <CropStatusTag status={crop.status} />
      </TableCell>
      {/* Nút thao tác cách mép thẻ 12: icon thẳng mép chữ 24 của bảng (D5). */}
      <TableCell
        align={COL.actions.align}
        className="w-px py-0 in-data-[area=admin]:last:pe-3"
      >
        <RowActions {...props} />
      </TableCell>
    </TableRow>
  )
}

/**
 * Một loại cây trong danh sách thẻ (dưới 1024; v4 MA3): ảnh 48 bo 16, tên `type-title` và mã
 * `type-body-sm` mờ; tag trạng thái góc phải trên. Hàng dưới là hai cặp nhãn – giá trị "Số
 * bệnh", "Mã lớp khoẻ mạnh" (thay dòng meta nối "·") và nút thao tác bên phải.
 */
function CropListItem(props: CropItemProps) {
  const T = useText(CATALOG_TEXT)
  const locale = useLocale()
  const { crop } = props
  return (
    <li
      className={cn(
        LIST_ITEM_CLASS,
        "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <CropImage crop={crop} className="size-12" />
        <div className="grid min-w-0 grid-cols-1">
          <Link
            href={cropEditHref(crop.id)}
            className={cn("truncate type-title text-fg", STRETCHED_LINK)}
          >
            {crop.name}
          </Link>
          <span className="truncate type-body-sm text-fg-subtle">
            {crop.code}
          </span>
        </div>
      </div>
      <div className="self-start">
        <CropStatusTag status={crop.status} />
      </div>
      <dl className="m-0 flex min-w-0 flex-wrap items-start gap-x-6 gap-y-2 self-end">
        <div className="grid gap-0.5">
          <dt className="type-body-sm text-fg-subtlest">
            {T.COL_DISEASE_COUNT}
          </dt>
          <dd className="m-0 type-body text-fg type-num">
            {formatCount(crop.diseaseCount, locale)}
          </dd>
        </div>
        <div className="grid min-w-0 gap-0.5">
          <dt className="type-body-sm text-fg-subtlest">{T.COL_HEALTHY}</dt>
          <dd className="m-0 min-w-0">
            <HealthyCode
              code={crop.healthyClassCode}
              className="[overflow-wrap:anywhere]"
            />
          </dd>
        </div>
      </dl>
      <div className="self-end">
        <RowActions {...props} inCard />
      </div>
    </li>
  )
}

/** Ảnh loại cây bo 16; không có ảnh thì `CoverImage` hiện icon `Leaf`. */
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
