import { pickText } from "@/lib/i18n/locale"

import { DEVICE_TEXT } from "./text"

/**
 * Kiểm tra và nén ảnh phía trình duyệt (design/06; fe-coding-rules mục 6).
 * KHÔNG resize về 224×224: việc đó thuộc AI service (FL DIAG-02).
 */

export type ImageFormat = "image/jpeg" | "image/png"

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const

/** C4 UC02 4a, 5a1 (specs_diagnosis BR-04, OQ-99). */
export const IMAGE_RULES = {
  types: ["image/jpeg", "image/png"] as const,
  /** Dùng cho `<input accept>`: gồm cả đuôi tệp để máy Android trả MIME rỗng vẫn chọn được. */
  accept: "image/jpeg,image/png,.jpg,.jpeg,.png",
  maxBytes: 10 * 1024 * 1024,
  /** Câu lỗi theo ngôn ngữ đang dùng, đọc lúc báo lỗi (`DEVICE_TEXT.INVALID_IMAGE`). */
  get message(): string {
    return pickText(DEVICE_TEXT).INVALID_IMAGE
  },
}

/** Nhận diện JPG/PNG theo 8 byte đầu, khớp `detectImageType` của backend; không tin `file.type` (OQ-99). */
export async function detectImageFormat(
  blob: Blob
): Promise<ImageFormat | null> {
  const h = new Uint8Array(await blob.slice(0, 8).arrayBuffer())
  if (h.length >= 3 && h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) {
    return "image/jpeg"
  }
  if (h.length >= 8 && PNG_SIGNATURE.every((b, i) => h[i] === b)) {
    return "image/png"
  }
  return null
}

export type ImageCheck =
  | { ok: true; image: Blob }
  | { ok: false; message: string }

/** BR-04, OQ-99: JPG/PNG theo chữ ký tệp, `0 < size ≤ 10 MB`. */
export async function checkImageFile(file: Blob): Promise<ImageCheck> {
  const fail = { ok: false as const, message: pickText(DEVICE_TEXT).INVALID_IMAGE }
  if (file.size === 0 || file.size > IMAGE_RULES.maxBytes) return fail
  const format = await detectImageFormat(file).catch(() => null)
  if (!format) return fail
  return {
    ok: true,
    image: file.type === format ? file : new Blob([file], { type: format }),
  }
}

export interface CompressOptions {
  /** Cạnh dài tối đa sau khi nén (px). */
  maxDimension: number
  /** Chất lượng JPEG 0–1. */
  quality: number
}

/**
 * Tham số nén mặc định (đề xuất, chưa có trong tài liệu): giữ đủ chi tiết lá cho
 * AI service tự resize, nhưng giảm mạnh dung lượng ảnh điện thoại.
 */
export const DEFAULT_COMPRESS: CompressOptions = {
  maxDimension: 1600,
  quality: 0.85,
}

export interface ImageProcessor {
  /** Nén thành JPEG; nếu kết quả không nhỏ hơn ảnh gốc thì trả ảnh gốc. */
  compress(image: Blob, options?: Partial<CompressOptions>): Promise<Blob>
}

/** Bản cài trên trình duyệt: createImageBitmap (tự xoay theo EXIF) + canvas. */
export const webImageProcessor: ImageProcessor = {
  async compress(image, options) {
    const { maxDimension, quality } = { ...DEFAULT_COMPRESS, ...options }
    const bitmap = await createImageBitmap(image, {
      imageOrientation: "from-image",
    })
    const scale = Math.min(
      1,
      maxDimension / Math.max(bitmap.width, bitmap.height)
    )
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d")
    if (!ctx) {
      bitmap.close()
      return image
    }
    ctx.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality)
    )
    return blob && blob.size < image.size ? blob : image
  },
}
