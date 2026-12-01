import { getLocale } from "@/lib/i18n/locale"

/** Dạng lỗi chuẩn của backend (TD-05). */
export interface FieldError {
  field: string
  message: string
}

export interface ErrorBody {
  statusCode: number
  code: string
  message: string
  errors?: FieldError[]
}

/**
 * Câu cho lỗi phía client, khi backend không trả được câu.
 * Do Claude soạn (chưa có trong specs), chờ Dương duyệt. Lỗi nghiệp vụ luôn
 * dùng `message` backend trả về, đã đúng câu trong specs và theo ngôn ngữ đang chọn.
 */
const clientErrorsVi = {
  NETWORK_ERROR: "Không kết nối được máy chủ. Kiểm tra mạng và thử lại.",
  INTERNAL_ERROR: "Đã có lỗi xảy ra, vui lòng thử lại sau",
}

/** Bản tiếng Anh (P4 song ngữ, Claude dịch; `INTERNAL_ERROR` trùng câu backend). */
const clientErrorsEn: typeof clientErrorsVi = {
  NETWORK_ERROR:
    "Can't connect to the server. Check your connection and try again.",
  INTERNAL_ERROR: "Something went wrong. Please try again later.",
}

function clientErrorsNow(): typeof clientErrorsVi {
  return getLocale() === "en" ? clientErrorsEn : clientErrorsVi
}

/**
 * Dùng được hai cách (P4 song ngữ): như mọi bộ chữ `{ vi, en }` qua `useText`/`pickText`, hoặc
 * đọc thẳng `CLIENT_ERRORS.INTERNAL_ERROR` (lấy theo ngôn ngữ **lúc đọc**, hợp với code trong
 * hàm xử lý sự kiện và ngoài React).
 */
export const CLIENT_ERRORS = {
  vi: clientErrorsVi,
  en: clientErrorsEn,
  get NETWORK_ERROR(): string {
    return clientErrorsNow().NETWORK_ERROR
  },
  get INTERNAL_ERROR(): string {
    return clientErrorsNow().INTERNAL_ERROR
  },
}

/** Mọi lỗi từ `lib/api` đều là ApiError. UI hiển thị `message`, rẽ nhánh theo `code`. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly errors: FieldError[]

  constructor(body: ErrorBody) {
    super(body.message)
    this.name = "ApiError"
    this.status = body.statusCode
    this.code = body.code
    this.errors = body.errors ?? []
  }

  static network(): ApiError {
    return new ApiError({
      statusCode: 0,
      code: "NETWORK_ERROR",
      message: CLIENT_ERRORS.NETWORK_ERROR,
    })
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

/** `errors[]` → `{ field: message }` để hiện lỗi ngay dưới từng trường. */
export function fieldErrors(error: unknown): Record<string, string> {
  if (!isApiError(error)) return {}
  return Object.fromEntries(error.errors.map((e) => [e.field, e.message]))
}

/** Đọc body lỗi; body sai dạng thì dùng câu dự phòng theo status. */
export function toApiError(status: number, body: unknown): ApiError {
  const b = body as Partial<ErrorBody> | null
  if (b && typeof b.code === "string" && typeof b.message === "string") {
    return new ApiError({
      statusCode: typeof b.statusCode === "number" ? b.statusCode : status,
      code: b.code,
      message: b.message,
      errors: Array.isArray(b.errors) ? b.errors : undefined,
    })
  }
  return new ApiError({
    statusCode: status,
    code: "INTERNAL_ERROR",
    message: CLIENT_ERRORS.INTERNAL_ERROR,
  })
}
