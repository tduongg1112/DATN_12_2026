"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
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
 * S2 Máy ảnh (BR-02, BR-05; design_system/screens/diagnosis.md; bản v4, Figma U2d, M2d): lớp phủ
 * toàn màn nền Moss (`surface-inverse`), che sidebar, thanh trên và dock. Bọc `@base-ui/react/dialog`
 * để giữ tiêu điểm trong lớp phủ, khoá cuộn, đóng bằng Esc và trả tiêu điểm về nút mở (DS 9.4).
 */
export function CameraView({ onCapture, onUpload, onClose }: CameraViewProps) {
  const T = useText(DIAGNOSIS_TEXT)
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const sessionRef = React.useRef<CameraSession | null>(null)
  const [attempt, setAttempt] = React.useState(0)
  const [state, setState] = React.useState<CameraState>(() =>
    device.camera.isSupported()
      ? { status: "starting" }
      : { status: "error", denied: false }
  )

  React.useEffect(() => {
    const video = videoRef.current
    if (!video || !device.camera.isSupported()) return
    let cancelled = false
    setState({ status: "starting" })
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
  }, [attempt])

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
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <Dialog.Portal>
        <Dialog.Popup
          aria-label={T.TAKE_PHOTO}
          className="fixed inset-0 z-[var(--z-modal)] flex flex-col bg-surface-inverse text-fg-inverse outline-none"
        >
          <Dialog.Title className="sr-only">{T.TAKE_PHOTO}</Dialog.Title>
          {/* Từ 1024: ô video vuông tối đa 640, bo 28, ở giữa; dưới 1024: video phủ kín. */}
          <div className="absolute inset-0 lg:inset-auto lg:top-1/2 lg:left-1/2 lg:aspect-square lg:w-[min(640px,calc(100dvh-240px))] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:overflow-hidden lg:rounded-2xl">
            <video
              ref={videoRef}
              className="size-full object-cover"
              playsInline
              muted
              aria-hidden
            />
          </div>

          {/* Hàng trên và hàng nút nổi trên cùng lớp, để khung ngắm nằm đúng tâm màn (tâm ô video). */}
          <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 pt-[calc(12px+env(safe-area-inset-top,0px))] lg:px-8 lg:pt-6">
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    className={ROUND_BUTTON}
                    aria-label={T.CLOSE_CAMERA}
                    onClick={onClose}
                  />
                }
              >
                <X aria-hidden className="size-5" />
              </TooltipTrigger>
              <TooltipContent side="bottom" tone="light">
                {T.CLOSE_CAMERA}
              </TooltipContent>
            </Tooltip>
            <span aria-hidden className="type-title text-fg-inverse">
              {T.TAKE_PHOTO}
            </span>
            <span className="size-11" aria-hidden />
          </header>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
            {state.status === "error" ? (
              <div
                role="alert"
                className="grid w-full max-w-100 justify-items-center gap-5 rounded-2xl bg-surface p-6 text-center text-fg shadow-overlay"
              >
                <span
                  aria-hidden
                  className="grid size-18 place-items-center rounded-full bg-neutral text-icon-subtle"
                >
                  <CameraOff className="size-6" />
                </span>
                <p className="m-0 type-body">
                  {state.denied ? T.CAMERA_DENIED : T.CAMERA_UNAVAILABLE}
                </p>
                <div className="grid w-full gap-3">
                  <Button onClick={onUpload}>{T.UPLOAD}</Button>
                  {state.denied && (
                    <Button
                      variant="secondary-gray"
                      onClick={() => setAttempt((n) => n + 1)}
                    >
                      {T.RETRY}
                    </Button>
                  )}
                  <Button variant="secondary-gray" onClick={onClose}>
                    {T.CLOSE}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {/* Khung ngắm vuông viền trắng 2, bo 12, đúng tâm màn; dưới 1024 cạnh 80% cạnh ngắn (tối
                 * đa 60% chiều cao) và phần ngoài khung phủ Moss mờ (Figma M2d), từ 1024 bằng 80% ô video.
                 * Gợi ý nằm ngay dưới khung, cách 16. */}
                <div className="relative">
                  <div
                    className="aspect-square w-[min(80vw,60dvh)] rounded-sm border-2 border-white max-lg:shadow-[0_0_0_100vmax_var(--overlay-backdrop)] lg:w-[min(512px,calc(80dvh-192px))]"
                    aria-hidden
                  />
                  <p
                    className="glass-dark absolute top-full left-1/2 m-0 mt-4 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full px-4 py-2 text-center type-body-sm text-fg-inverse"
                    aria-live="polite"
                  >
                    {state.status === "starting"
                      ? T.CAMERA_STARTING
                      : T.FRAME_HINT}
                  </p>
                </div>
              </>
            )}
          </div>

          {state.status !== "error" && (
            <footer className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-10 pt-4 pb-[calc(32px+env(safe-area-inset-bottom,0px))] lg:pb-[calc(24px+env(safe-area-inset-bottom,0px))]">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      className="glass-dark grid size-13 cursor-pointer place-items-center rounded-full text-icon-inverse transition-opacity duration-[var(--dur-fast)] ease-standard outline-none hover:opacity-90 focus-visible:ring-focus-inverse"
                      aria-label={T.UPLOAD}
                      onClick={onUpload}
                    />
                  }
                >
                  <Upload aria-hidden className="size-5" />
                </TooltipTrigger>
                <TooltipContent tone="light">{T.UPLOAD}</TooltipContent>
              </Tooltip>
              {/* Nút chụp: vòng trắng 72 (viền 3), lõi trắng 56. */}
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      className="grid size-18 cursor-pointer place-items-center rounded-full border-3 border-white transition-opacity duration-[var(--dur-fast)] ease-standard outline-none focus-visible:ring-focus-inverse disabled:cursor-not-allowed disabled:opacity-60"
                      aria-label={T.SHUTTER}
                      onClick={capture}
                      disabled={state.status !== "ready"}
                    />
                  }
                >
                  <span aria-hidden className="size-14 rounded-full bg-white" />
                </TooltipTrigger>
                <TooltipContent tone="light">{T.SHUTTER}</TooltipContent>
              </Tooltip>
              <span className="size-13" aria-hidden />
            </footer>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Nút tròn kính trắng 44 trên nền tối (đóng máy ảnh). */
const ROUND_BUTTON =
  "glass grid size-11 cursor-pointer place-items-center rounded-full text-icon outline-none transition-opacity duration-[var(--dur-fast)] ease-standard hover:opacity-90 focus-visible:ring-focus-inverse"
