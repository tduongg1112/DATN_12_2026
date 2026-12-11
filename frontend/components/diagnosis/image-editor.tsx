"use client"

import * as React from "react"
import { Camera, ImagePlus, RotateCcw, RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  cropRect,
  cssFilter,
  drawRotated,
  EDIT_LIMITS,
  INITIAL_EDIT,
  normalizeEdit,
  panEdit,
  rotateEdit,
  type EditState,
} from "@/lib/diagnosis/image-edit"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { formatDecimal, UI_TEXT, useLocale, useText } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type SetEdit = React.Dispatch<React.SetStateAction<EditState>>

/** Khung cắt cách mép vùng ảnh 8%, phần ngoài khung làm tối. */
const FRAME_INSET = 0.08
/** Mỗi lần bấm phím mũi tên dịch ảnh 5% khung. */
const KEY_STEP = 0.05

/**
 * Vùng ảnh vuông của S3 (BR-03; bản v4, Figma U2b, M2b): nền Moss (`surface-inverse`), bo 20; ảnh
 * nằm dưới khung cắt vuông viền trắng 2 (cách mép 8%), phần ngoài khung phủ Moss mờ
 * (`--overlay-backdrop`). Kéo hoặc dùng phím mũi tên để dịch. Ảnh xem trước vẽ bằng canvas, độ sáng
 * và tương phản xem trước bằng bộ lọc CSS; ảnh gửi đi xuất bằng `exportEdited` với cùng công thức.
 */
export function ImageEditor({
  image,
  edit,
  onChange,
  disabled = false,
  className,
}: {
  image: ImageBitmap
  edit: EditState
  onChange: SetEdit
  disabled?: boolean
  className?: string
}) {
  const T = useText(DIAGNOSIS_TEXT)
  const boxRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const dragRef = React.useRef<{ x: number; y: number } | null>(null)
  const [boxSize, setBoxSize] = React.useState(0)

  React.useEffect(() => {
    const box = boxRef.current
    if (!box) return
    const observer = new ResizeObserver(([entry]) =>
      setBoxSize(entry.contentRect.width)
    )
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx || boxSize === 0) return
    const size = Math.round(boxSize * (window.devicePixelRatio || 1))
    if (canvas.width !== size) {
      canvas.width = size
      canvas.height = size
    }
    const { x, y, side } = cropRect(edit, image)
    const offset = size * FRAME_INSET
    const k = (size - 2 * offset) / side
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, size, size)
    ctx.imageSmoothingQuality = "high"
    ctx.setTransform(k, 0, 0, k, offset - x * k, offset - y * k)
    drawRotated(ctx, image, edit.rotation)
  }, [image, edit, boxSize])

  const frameSize = boxSize * (1 - 2 * FRAME_INSET)
  const pan = (dx: number, dy: number) =>
    onChange((prev) => panEdit(prev, image, dx, dy))

  return (
    <div
      ref={boxRef}
      role="application"
      aria-label={T.IMAGE_AREA}
      tabIndex={disabled ? -1 : 0}
      className={cn(
        "relative aspect-square w-full touch-none overflow-hidden rounded-lg bg-surface-inverse outline-none select-none focus-visible:ring-focus-brand",
        !disabled && "cursor-grab active:cursor-grabbing",
        className
      )}
      onPointerDown={(e) => {
        if (disabled) return
        e.currentTarget.setPointerCapture(e.pointerId)
        dragRef.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerMove={(e) => {
        const last = dragRef.current
        if (!last || frameSize === 0) return
        dragRef.current = { x: e.clientX, y: e.clientY }
        pan((e.clientX - last.x) / frameSize, (e.clientY - last.y) / frameSize)
      }}
      onPointerUp={() => {
        dragRef.current = null
      }}
      onPointerCancel={() => {
        dragRef.current = null
      }}
      onKeyDown={(e) => {
        if (disabled) return
        const step: Record<string, [number, number]> = {
          ArrowLeft: [-KEY_STEP, 0],
          ArrowRight: [KEY_STEP, 0],
          ArrowUp: [0, -KEY_STEP],
          ArrowDown: [0, KEY_STEP],
        }
        const move = step[e.key]
        if (!move) return
        e.preventDefault()
        pan(move[0], move[1])
      }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full"
        style={{ filter: cssFilter(edit) }}
        aria-hidden
      />
      {/* Khung cắt viền trắng; phần ngoài khung phủ nền mờ `overlay-backdrop`. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[8%] rounded-sm border-2 border-fg-inverse shadow-[0_0_0_100vmax_var(--overlay-backdrop)]"
      />
    </div>
  )
}

/**
 * Công cụ dưới ảnh ở S3 (BR-03; bản v4, Figma U2b, M2b): hàng nút chữ màu Leaf "Xoay" (trái) và
 * "Chụp lại" (phải) rộng bằng ảnh (`max-w-112`, như `ImageEditor` ở nơi dùng), cách ảnh 8; rồi
 * ba thanh trượt "Phóng to", "Độ sáng", "Độ tương phản" cách hàng nút 20, rộng hết card (từ 768
 * một hàng ba cột cách nhau 24). Đang phân tích hoặc báo lỗi thì vẫn hiện nhưng khoá và mờ 50%
 * (`disabled`, Figma U2c).
 */
export function EditTools({
  edit,
  onChange,
  image,
  onRetake,
  source = "camera",
  disabled = false,
}: {
  edit: EditState
  onChange: SetEdit
  image: ImageBitmap
  onRetake: () => void
  source?: "camera" | "upload"
  disabled?: boolean
}) {
  const T = useText(DIAGNOSIS_TEXT)
  const ui = useText(UI_TEXT)
  const locale = useLocale()
  const isModified =
    edit.rotation !== INITIAL_EDIT.rotation ||
    edit.zoom !== INITIAL_EDIT.zoom ||
    edit.centerX !== INITIAL_EDIT.centerX ||
    edit.centerY !== INITIAL_EDIT.centerY ||
    edit.brightness !== INITIAL_EDIT.brightness ||
    edit.contrast !== INITIAL_EDIT.contrast
  return (
    <div className={cn("grid gap-5", disabled && "opacity-50")}>
      <div
        role="group"
        aria-label={T.EDIT_TITLE}
        className="mx-auto flex w-full max-w-112 flex-wrap items-center justify-between gap-2"
      >
        {/* Nút `link` có padding 8: lùi 8 để chữ thẳng mép ảnh. */}
        <div className="flex items-center gap-2">
          <Button
            variant="link"
            size="sm"
            className={cn(TOOL_BUTTON, "-ml-2")}
            disabled={disabled}
            onClick={() => onChange(rotateEdit)}
          >
            <RotateCw aria-hidden />
            {T.ROTATE}
          </Button>
          {isModified && (
            <Button
              variant="link"
              size="sm"
              className={TOOL_BUTTON}
              disabled={disabled}
              onClick={() => onChange(INITIAL_EDIT)}
            >
              <RotateCcw aria-hidden />
              {ui.RESET}
            </Button>
          )}
        </div>
        <Button
          variant="link"
          size="sm"
          className={cn(TOOL_BUTTON, "-mr-2")}
          disabled={disabled}
          onClick={onRetake}
        >
          {source === "upload" ? (
            <ImagePlus aria-hidden />
          ) : (
            <Camera aria-hidden />
          )}
          {source === "upload" ? T.CHANGE_PHOTO : T.RETAKE}
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <RangeField
          label={T.ZOOM}
          value={edit.zoom}
          limits={EDIT_LIMITS.zoom}
          format={(v) => `${formatDecimal(v, 1, locale)}×`}
          disabled={disabled}
          onValue={(zoom) =>
            onChange((prev) => normalizeEdit({ ...prev, zoom }, image))
          }
        />
        <RangeField
          label={T.BRIGHTNESS}
          value={edit.brightness}
          limits={EDIT_LIMITS.brightness}
          format={(v) => `${v}%`}
          disabled={disabled}
          onValue={(brightness) =>
            onChange((prev) => ({ ...prev, brightness }))
          }
        />
        <RangeField
          label={T.CONTRAST}
          value={edit.contrast}
          limits={EDIT_LIMITS.contrast}
          format={(v) => `${v}%`}
          disabled={disabled}
          onValue={(contrast) => onChange((prev) => ({ ...prev, contrast }))}
        />
      </div>
    </div>
  )
}

/**
 * Nút công cụ: S (32) từ 768; dưới 768 cao 44 cho vùng chạm. Khi khoá giữ màu Leaf, cả nhóm đã
 * mờ 50% (Figma U2c), không chồng thêm màu vô hiệu.
 */
const TOOL_BUTTON =
  "max-md:h-11 disabled:text-fg-brand [&_svg:not([class*='size-'])]:size-4.5"

/** Thumb của thanh trượt (18): dùng cho cả thumb gốc (ẩn, quyết định vị trí bấm) và thumb vẽ. */
const THUMB = 18

/**
 * Thanh trượt có nhãn và số (bản v4, Figma U2b): nhãn `type-body-sm font-medium`, số
 * `text-fg-subtle` bên phải; rãnh cao 4 nền Moss 10%, phần đã kéo Moss, nút kéo tròn trắng 18 viền
 * Moss 2. Dùng `input type="range"` thật (trong suốt, nằm trên phần vẽ) nên bàn phím và trình đọc
 * màn hình vẫn dùng được; thumb gốc đặt cùng cỡ 18 để vị trí bấm khớp thumb vẽ. Vùng bấm cao 44
 * dưới 768, 24 từ 768. Vòng focus hiện trên thumb vẽ. Các thanh cách nhau 24.
 */
function RangeField({
  label,
  value,
  limits,
  format,
  onValue,
  disabled = false,
}: {
  label: string
  value: number
  limits: { min: number; max: number; step: number }
  format: (value: number) => string
  onValue: (value: number) => void
  disabled?: boolean
}) {
  const id = React.useId()
  const ratio = Math.min(
    1,
    Math.max(0, (value - limits.min) / (limits.max - limits.min || 1))
  )
  const center = `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${ratio})`
  return (
    <div className="grid min-w-0 gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="type-body-sm font-medium text-fg">
          {label}
        </label>
        <output
          htmlFor={id}
          className="type-body-sm text-fg-subtle type-num"
        >
          {format(value)}
        </output>
      </div>
      {/* Dưới 768 vùng bấm cao 44 nhưng lùi 10 trên dưới để nhịp chữ giống Figma M2b. */}
      <div className="relative -my-2.5 h-11 md:my-0 md:h-6">
        <input
          id={id}
          type="range"
          min={limits.min}
          max={limits.max}
          step={limits.step}
          value={value}
          aria-valuetext={format(value)}
          disabled={disabled}
          onChange={(e) => onValue(Number(e.target.value))}
          className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none bg-transparent opacity-0 outline-none disabled:cursor-not-allowed [&::-moz-range-thumb]:size-4.5 [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:size-4.5 [&::-webkit-slider-thumb]:appearance-none"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-surface-inverse/10"
        >
          <span
            className="absolute inset-y-0 left-0 bg-control-on"
            style={{ width: center }}
          />
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 size-4.5 -translate-1/2 rounded-full border-2 border-control-on bg-white peer-focus-visible:ring-focus-brand"
          style={{ left: center }}
        />
      </div>
    </div>
  )
}
