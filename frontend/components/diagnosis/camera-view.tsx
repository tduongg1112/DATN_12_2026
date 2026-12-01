"use client"

import * as React from "react"
import { CameraOff, Upload, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { CameraError, device, type CameraSession } from "@/lib/device"
import { useText } from "@/lib/i18n"

type CameraState =
  | { status: "starting" }
  | { status: "ready" }
  | { status: "capturing" }
  | { status: "error"; denied: boolean }

interface CameraViewProps {
  /** Ảnh vừa chụp (camera đã tắt). */
  onCapture: (image: Blob) => void
  /** Chuyển sang chọn tệp. Gọi ngay trong sự kiện bấm để trình duyệt cho mở hộp chọn tệp. */
  onUpload: () => void
  onClose: () => void
}

/**
 * S2 Máy ảnh (BR-02, BR-05; khuôn "Chụp ảnh" DS 6.6, design_system/screens/diagnosis.md):
 * lớp phủ toàn màn nền `surface-inverse`, che sidebar, thanh trên và dock; khung ngắm vuông.
 * Camera chỉ gọi qua `lib/device`.
 */
export function CameraView({ onCapture, onUpload, onClose }: CameraViewProps) {
  const T = useText(DIAGNOSIS_TEXT)
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const sessionRef = React.useRef<CameraSession | null>(null)
  const [state, setState] = React.useState<CameraState>(() =>
    device.camera.isSupported()
      ? { status: "starting" }
      : { status: "error", denied: false }
  )

  React.useEffect(() => {
    const video = videoRef.current
    if (!video || !device.camera.isSupported()) return
    let cancelled = false
    device.camera.start(video).then(
      (session) => {
        if (cancelled) {
          session.stop()
          return
        }
        sessionRef.current = session
        setState({ status: "ready" })
      },
      (error: unknown) => {
        if (cancelled) return
        const denied =
          error instanceof CameraError && error.kind === "permission_denied"
        setState({ status: "error", denied })
      }
    )
    return () => {
      cancelled = true
      sessionRef.current?.stop()
      sessionRef.current = null
    }
  }, [])

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  async function capture() {
    const session = sessionRef.current
    if (!session || state.status !== "ready") return
    setState({ status: "capturing" })
    try {
      const image = await session.capture()
      session.stop()
      sessionRef.current = null
      onCapture(image)
    } catch {
      setState({ status: "error", denied: false })
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={T.TAKE_PHOTO}
      className="fixed inset-0 z-[var(--z-modal)] flex flex-col bg-surface-inverse text-fg-inverse"
    >
      {/* Desktop: khung video tối đa 720 × 720 bo 12 ở giữa; mobile: video phủ kín. */}
      <div className="absolute inset-0 lg:inset-auto lg:top-1/2 lg:left-1/2 lg:aspect-square lg:w-[min(720px,calc(100dvh-64px))] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:overflow-hidden lg:rounded-xl">
        <video
          ref={videoRef}
          className="size-full object-cover"
          playsInline
          muted
          aria-hidden
        />
      </div>

      <header className="relative flex items-center justify-between px-4 pt-[calc(12px+env(safe-area-inset-top,0px))] lg:px-8 lg:pt-6">
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                className={ROUND_BUTTON}
                aria-label={T.CLOSE_CAMERA}
                onClick={onClose}
                autoFocus
              />
            }
          >
            <X aria-hidden className="size-6" />
          </TooltipTrigger>
          <TooltipContent side="bottom" tone="light">
            {T.CLOSE_CAMERA}
          </TooltipContent>
        </Tooltip>
        <h2 className="m-0 type-title">{T.TAKE_PHOTO}</h2>
        <span className="size-11" aria-hidden />
      </header>

      <div className="relative flex flex-1 flex-col items-center justify-center gap-4 px-4">
        {state.status === "error" ? (
          <div
            role="alert"
            className="grid w-full max-w-100 justify-items-center gap-4 rounded-xl bg-surface p-6 text-center text-fg"
          >
            <span
              aria-hidden
              className="grid size-16 place-items-center rounded-full bg-neutral-subtlest text-icon-subtle"
            >
              <CameraOff className="size-6" />
            </span>
            <p className="m-0 type-body">
              {state.denied ? T.CAMERA_DENIED : T.CAMERA_UNAVAILABLE}
            </p>
            <div className="grid w-full gap-3">
              <Button size="lg" onClick={onUpload}>
                {T.UPLOAD}
              </Button>
              <Button size="lg" variant="secondary-gray" onClick={onClose}>
                {T.CLOSE}
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Khung ngắm vuông viền 2px trắng, bo 12 (DS 4.2), cạnh 80% cạnh ngắn. */}
            <div
              className="aspect-square w-[min(80vw,80dvh)] rounded-xl border-2 border-fg-inverse lg:w-[min(576px,calc(80dvh-64px))]"
              aria-hidden
            />
            <p className="m-0 type-body" aria-live="polite">
              {state.status === "starting" ? T.CAMERA_STARTING : T.FRAME_HINT}
            </p>
          </>
        )}
      </div>

      {state.status !== "error" && (
        <footer className="relative flex items-center justify-center gap-10 pt-4 pb-[calc(32px+env(safe-area-inset-bottom,0px))]">
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  className="grid size-12 cursor-pointer place-items-center rounded-full bg-surface-inverse-hover text-icon-inverse transition-colors duration-[var(--dur-fast)] ease-standard outline-none focus-visible:ring-focus-inverse"
                  aria-label={T.UPLOAD}
                  onClick={onUpload}
                />
              }
            >
              <Upload aria-hidden className="size-5" />
            </TooltipTrigger>
            <TooltipContent tone="light">{T.UPLOAD}</TooltipContent>
          </Tooltip>
          {/* Nút chụp tròn trắng 64 có vòng viền. */}
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  className="size-16 cursor-pointer rounded-full border-4 border-surface-inverse bg-surface ring-2 ring-fg-inverse transition-opacity duration-[var(--dur-fast)] ease-standard outline-none focus-visible:ring-focus-inverse disabled:cursor-not-allowed disabled:opacity-60"
                  aria-label={T.SHUTTER}
                  onClick={capture}
                  disabled={state.status !== "ready"}
                />
              }
            />
            <TooltipContent tone="light">{T.SHUTTER}</TooltipContent>
          </Tooltip>
          <span className="size-12" aria-hidden />
        </footer>
      )}
    </div>
  )
}

/** Nút tròn 44 nền trắng trên nền tối (đóng máy ảnh). */
const ROUND_BUTTON =
  "grid size-11 cursor-pointer place-items-center rounded-full bg-surface text-icon outline-none transition-colors duration-[var(--dur-fast)] ease-standard hover:bg-neutral focus-visible:ring-focus-inverse"
