"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { PageSkeleton } from "@/components/ds/states"
import { UserPageShell } from "@/components/layout/page-shells"
import { Button } from "@/components/ui/button"
import { Card, CardFooter } from "@/components/ui/card"
import { useApiRequest } from "@/hooks/use-api-request"
import { CLIENT_ERRORS, fieldErrors, isApiError } from "@/lib/api"
import { diagnosesApi } from "@/lib/api/diagnoses"
import { libraryApi } from "@/lib/api/library"
import { plantsApi } from "@/lib/api/plants"
import {
  checkImageFile,
  device,
  DEVICE_TEXT,
  IMAGE_RULES,
} from "@/lib/device"
import {
  exportEdited,
  INITIAL_EDIT,
  type EditState,
} from "@/lib/diagnosis/image-edit"
import { useAuth } from "@/lib/auth"
import { rememberResult } from "@/lib/diagnosis/result-cache"
import { DIAGNOSIS_TEXT } from "@/lib/diagnosis/text"
import { useDocumentTitle, useText } from "@/lib/i18n"
import { PLANTS_TEXT } from "@/lib/plants/text"
import { diagnosisResultHref, parsePositiveId, ROUTES } from "@/lib/navigation"
import type { CreateDiagnosisInput } from "@/lib/types/diagnosis"
import { cn } from "@/lib/utils"

import { AnalysisErrorPanel, AnalyzingPanel } from "./analysis-status"
import { CameraView } from "./camera-view"
import { CropPicker } from "./crop-picker"
import { EditTools, ImageEditor } from "./image-editor"
import { CaptureGuide, PhotoSource } from "./pick-photo"
import { StepLayout } from "./step-card"

interface Photo {
  /** Ảnh đã chọn hoặc chụp, đã nén (TD-17). Gửi lên làm ảnh gốc. */
  original: Blob
  bitmap: ImageBitmap
  source: "camera" | "upload"
}

type Submission =
  | { status: "idle" }
  | { status: "analyzing"; attempt: number }
  /** `retryable`: lỗi tạm thời, gửi lại được đúng ảnh cũ (TD-26). */
  | { status: "error"; message: string; retryable: boolean }

/** Lỗi do ảnh: chỉ còn cách chụp lại (design_system/screens/diagnosis.md S4). */
const IMAGE_ERROR_CODES = new Set([
  "AI_IMAGE_REJECTED",
  "INVALID_IMAGE_TYPE",
  "IMAGE_TOO_LARGE",
])
/** Lỗi loại cây: báo dưới hàng chip. */
const CROP_ERROR_CODES = new Set(["VALIDATION_ERROR", "CROP_NOT_FOUND"])

/**
 * Trang `/diagnose` (UC02), khuôn Tác vụ (DS 6.6; design_system/screens/diagnosis.md S1 → S4):
 * khung trang, page header và tiêu đề tab theo ngôn ngữ đang dùng (feature `i18n`). `?cropId=`
 * chọn sẵn loại cây, đọc bằng `useSearchParams` nên bọc `<Suspense>`.
 */
export function DiagnosePage() {
  const T = useText(DIAGNOSIS_TEXT)
  useDocumentTitle(T.PAGE_TITLE)
  return (
    <UserPageShell
      title={T.PAGE_TITLE}
      description={T.STEPS_INTRO}
      backHref={ROUTES.home}
    >
      <React.Suspense fallback={<PageSkeleton />}>
        <DiagnoseFlow />
      </React.Suspense>
    </UserPageShell>
  )
}

/**
 * Luồng chẩn đoán trên `/diagnose` (UC02): S1 chọn ảnh → S2 máy ảnh → S3 chỉnh ảnh, chọn
 * loại cây → S4 đang phân tích → `/diagnose/result?id=`. Ảnh chỉ nằm trong bộ nhớ, tải lại
 * trang thì về S1. `?cropId=` chọn sẵn loại cây (OQ-05). `?plantId=` chẩn đoán từ hồ sơ
 * cây (BR-24): khoá loại cây theo cây, kết quả tự gắn vào cây; cây không mở được thì chẩn
 * đoán như thường. Đọc `useSearchParams` nên trang phải bọc `<Suspense>`.
 *
 * Bố cục (bản v4, Figma U2, U2b, U2c, M2, M2b): từ 1024 lưới hai cột 1 : 0,47 (736 + 344 ở
 * 1440) cách 24, **hai cột bằng đáy**: cột trái là thẻ "Loại cây" (cố định từ S1 tới S4) rồi thẻ
 * bước 2 (nguồn ảnh ở S1; trình sửa ảnh ở S3, S4; thẻ này giãn tới đáy cột); cột phải là thẻ nền
 * Moss "Hướng dẫn chụp" cao hết hai hàng. Dưới 1024 một cột theo thứ tự loại cây → ảnh → hướng
 * dẫn, các khối cách nhau 20 (mobile) hoặc 24.
 * Thẻ bước 2 ở S3, S4 (Figma U2b): header bước, ảnh vuông 448 căn giữa, hàng công cụ cách ảnh 8,
 * thanh trượt, rồi "Tiếp tục" căn phải (dưới 768 dính đáy trên dock) hoặc khối đang phân tích,
 * khối lỗi; các phần cách nhau 24.
 */
export function DiagnoseFlow() {
  const T = useText(DIAGNOSIS_TEXT)
  const P = useText(PLANTS_TEXT)
  const D = useText(DEVICE_TEXT)
  const E = useText(CLIENT_ERRORS)
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const crops = useApiRequest("crops", (signal) => libraryApi.crops(signal))
  const plantIdParam = parsePositiveId(searchParams.get("plantId"))
  const plantRequest = useApiRequest(
    plantIdParam === null ? null : `plant:${plantIdParam}`,
    (signal) => plantsApi.get(plantIdParam ?? 0, signal)
  )
  const plant =
    plantRequest.data?.id === plantIdParam ? plantRequest.data : null
  /** Đang chờ thông tin cây thì chưa hiện chip loại cây. */
  const waitingPlant = plantIdParam !== null && !plant && !plantRequest.error

  const [cameraOpen, setCameraOpen] = React.useState(false)
  const [photo, setPhoto] = React.useState<Photo | null>(null)
  const [edit, setEdit] = React.useState<EditState>(INITIAL_EDIT)
  const [cropId, setCropId] = React.useState<number | null>(() =>
    parsePositiveId(searchParams.get("cropId"))
  )
  const [cropError, setCropError] = React.useState<string | null>(null)
  const [pickError, setPickError] = React.useState<string | null>(null)
  const [preparing, setPreparing] = React.useState(false)
  /** Đang xuất ảnh đã chỉnh trước khi gửi: khoá "Tiếp tục" để không gửi hai lần. */
  const [exporting, setExporting] = React.useState(false)
  const [submission, setSubmission] = React.useState<Submission>({
    status: "idle",
  })

  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const cropCardRef = React.useRef<HTMLDivElement>(null)
  const controllerRef = React.useRef<AbortController | null>(null)
  const uploadRef = React.useRef<CreateDiagnosisInput | null>(null)

  // Loại cây chọn sẵn từ URL chỉ dùng khi còn trong danh sách đang hiện.
  const plantCropHidden =
    plant !== null &&
    crops.data !== undefined &&
    !crops.data.some((c) => c.id === plant.crop.id)
  const selectedCropId = plant
    ? plantCropHidden
      ? null
      : plant.crop.id
    : cropId !== null && crops.data?.some((c) => c.id === cropId)
      ? cropId
      : null

  // Giải phóng ảnh cũ khi đổi ảnh hoặc rời trang.
  React.useEffect(() => () => photo?.bitmap.close(), [photo])
  // Rời trang khi đang chờ AI: ngừng chờ.
  React.useEffect(() => () => controllerRef.current?.abort(), [])

  function openFilePicker() {
    const input = fileInputRef.current
    if (!input) return
    input.value = ""
    input.click()
  }

  async function loadPhoto(image: Blob, source: "camera" | "upload") {
    setPreparing(true)
    setPickError(null)
    try {
      const original = await device.images.compress(image)
      if (original.size > IMAGE_RULES.maxBytes) throw new Error("too large")
      const bitmap = await createImageBitmap(original, {
        imageOrientation: "from-image",
      })
      setPhoto({ original, bitmap, source })
      setEdit(INITIAL_EDIT)
      setSubmission({ status: "idle" })
    } catch {
      // Tệp hỏng hoặc trình duyệt không đọc được: cùng câu BR-04.
      setPickError(D.INVALID_IMAGE)
    } finally {
      setPreparing(false)
    }
  }

  /**
   * Báo lỗi loại cây dưới hàng chip. Card nằm trên ảnh, có thể đã cuộn khỏi màn, nên cuộn tới
   * card và focus chip đầu (Dương duyệt 26/11). Việc cuộn và focus chạy sau khi render, lúc
   * hàng chip đã mở khoá (lỗi từ API đến khi chip còn đang khoá).
   */
  const [cropAlert, setCropAlert] = React.useState(0)
  function showCropError(message: string) {
    setCropError(message)
    setCropAlert((n) => n + 1)
  }
  React.useEffect(() => {
    const card = cropCardRef.current
    if (cropAlert === 0 || !card) return
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    card.scrollIntoView({
      block: "start",
      behavior: reduceMotion ? "auto" : "smooth",
    })
    card
      .querySelector<HTMLButtonElement>('[data-slot="filter-chip"]')
      ?.focus({ preventScroll: true })
  }, [cropAlert])

  async function handleFile(file: File) {
    setPreparing(true)
    setPickError(null)
    const check = await checkImageFile(file)
    if (!check.ok) {
      setPreparing(false)
      setPickError(check.message)
      return
    }
    await loadPhoto(check.image, "upload")
  }

  function retake() {
    controllerRef.current?.abort()
    uploadRef.current = null
    setPhoto(null)
    setSubmission({ status: "idle" })
  }

  function send() {
    const input = uploadRef.current
    if (!input) return
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setSubmission((prev) => ({
      status: "analyzing",
      attempt: (prev.status === "analyzing" ? prev.attempt : 0) + 1,
    }))
    diagnosesApi.create(input, controller.signal).then(
      (result) => {
        if (controller.signal.aborted) return
        if (user) rememberResult(result, user.id)
        router.push(diagnosisResultHref(result.id))
      },
      (error: unknown) => {
        if (controller.signal.aborted) return
        if (isApiError(error) && CROP_ERROR_CODES.has(error.code)) {
          setSubmission({ status: "idle" })
          showCropError(fieldErrors(error).cropId ?? error.message)
          crops.reload()
          return
        }
        setSubmission({
          status: "error",
          message: isApiError(error) ? error.message : E.INTERNAL_ERROR,
          retryable:
            !isApiError(error) ||
            error.status === 0 ||
            error.status >= 500 ||
            (!IMAGE_ERROR_CODES.has(error.code) && error.status >= 500),
        })
      }
    )
  }

  async function submit() {
    if (!photo || exporting) return
    if (plantCropHidden) {
      showCropError(T.CROP_HIDDEN)
      return
    }
    if (selectedCropId === null) {
      showCropError(T.CROP_REQUIRED)
      return
    }
    setCropError(null)
    setExporting(true)
    try {
      const processed = await exportEdited(photo.bitmap, edit)
      uploadRef.current = {
        original: photo.original,
        processed,
        cropId: selectedCropId,
        plantId: plant?.id,
      }
    } catch {
      setSubmission({
        status: "error",
        message: E.INTERNAL_ERROR,
        retryable: false,
      })
      return
    } finally {
      setExporting(false)
    }
    send()
  }

  const idle = submission.status === "idle"

  function cancel() {
    controllerRef.current?.abort()
    setSubmission({ status: "idle" })
  }

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={IMAGE_RULES.accept}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void handleFile(file)
        }}
      />

      {cameraOpen && (
        <CameraView
          onCapture={(image) => {
            setCameraOpen(false)
            void loadPhoto(image, "camera")
          }}
          onUpload={() => {
            setCameraOpen(false)
            openFilePicker()
          }}
          onClose={() => setCameraOpen(false)}
        />
      )}

      <div
        className={cn(
          "grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.47fr)] lg:items-start",
          // Mobile: chừa chỗ cho nút "Tiếp tục" dính đáy (cao 52 + cách 12).
          idle && photo && "max-md:pb-16"
        )}
      >
        <CropPicker
          ref={cropCardRef}
          className="lg:col-start-1 lg:row-start-1"
          crops={plant ? [plant.crop] : waitingPlant ? undefined : crops.data}
          note={plant ? P.DIAGNOSE_FOR(plant.name) : null}
          loadError={crops.error}
          onReload={crops.reload}
          value={selectedCropId}
          onChange={(id) => {
            setCropId(id)
            setCropError(null)
          }}
          error={plantCropHidden ? T.CROP_HIDDEN : cropError}
          disabled={!idle}
        />

        {!photo ? (
          <PhotoSource
            className="lg:col-start-1 lg:row-start-2 lg:self-stretch"
            onBrowse={openFilePicker}
            onDropFile={(file) => void handleFile(file)}
            onOpenCamera={() => setCameraOpen(true)}
            error={pickError}
            busy={preparing}
          />
        ) : (
          <Card className="min-w-0 gap-6 lg:col-start-1 lg:row-start-2 lg:self-stretch">
            {/* Bước 2 giữ ô số và tiêu đề; vùng tải ảnh được thay bằng trình chỉnh ảnh (S3, S4). */}
            <StepLayout step={2} title={T.UPLOAD_STEP_TITLE}>
              <div className="grid min-w-0 gap-2">
                {/* Cạnh tối đa 448 (Figma U2b). */}
                <ImageEditor
                  image={photo.bitmap}
                  edit={edit}
                  onChange={setEdit}
                  disabled={!idle}
                  className="mx-auto max-w-112"
                />
                <EditTools
                  edit={edit}
                  onChange={setEdit}
                  image={photo.bitmap}
                  onRetake={retake}
                  source={photo.source}
                  disabled={!idle}
                />
              </div>
            </StepLayout>
            {idle && (
              <CardFooter className="mt-0 max-md:hidden">
                <Button loading={exporting} onClick={submit}>
                  {T.CONTINUE}
                </Button>
              </CardFooter>
            )}
            {submission.status === "analyzing" && (
              <AnalyzingPanel key={submission.attempt} onCancel={cancel} />
            )}
            {submission.status === "error" && (
              <AnalysisErrorPanel
                message={submission.message}
                onRetry={submission.retryable ? send : undefined}
                onRetake={retake}
              />
            )}
          </Card>
        )}

        <CaptureGuide className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-stretch" />
      </div>

      {/* Mobile: "Tiếp tục" dính đáy trên dock kèm nền chuyển mờ tránh đè cắt nội dung. */}
      {idle && photo && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-canvas via-canvas/95 to-transparent px-5 pt-6 pb-[calc(94px+env(safe-area-inset-bottom,0px))] md:hidden">
          <Button
            className="pointer-events-auto w-full"
            loading={exporting}
            onClick={submit}
          >
            {T.CONTINUE}
          </Button>
        </div>
      )}
    </>
  )
}
