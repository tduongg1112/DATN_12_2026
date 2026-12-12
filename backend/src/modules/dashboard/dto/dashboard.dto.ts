import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  Validate,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
} from 'class-validator';
import { VALIDATION_ERROR } from '../../../common/exceptions/default-errors.js';
import {
  RESULT_TYPES,
  type ResultType,
} from '../../diagnosis/entities/diagnosis.entity.js';

/*
 * DTO của docs/dashboard/api_dashboard.md (S1, S2). Tham số do giao diện tạo, nên lỗi từng
 * trường dùng câu dự phòng "Dữ liệu không hợp lệ" (OQ-29). Thứ tự, giới hạn 366 ngày kiểm ở
 * service (`DASHBOARD_RANGE_INVALID`).
 */
const INVALID = { message: VALIDATION_ERROR.message };

/** Cỡ trang chi tiết chỉ số (OQ-65). */
export const DASHBOARD_PAGE_SIZE_DEFAULT = 20;
export const DASHBOARD_PAGE_SIZE_MAX = 50;

/** Ngày giờ ISO 8601 có múi giờ (như `history`, OQ-42). */
const ISO_WITH_ZONE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

/** Tên múi giờ IANA mà máy chủ biết (vd `Asia/Ho_Chi_Minh`, `UTC`). */
@ValidatorConstraint({ name: 'ianaTimeZone' })
class IanaTimeZone implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (
      typeof value !== 'string' ||
      !/^[A-Za-z][\w+-]*(\/[\w+-]+)*$/.test(value)
    ) {
      return false;
    }
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: value });
      return true;
    } catch {
      return false;
    }
  }
}

/** Khoảng `[from, to)` và `tz` dùng chung cho S1, S2 (OQ-65, OQ-106). */
export class DashboardRangeQuery {
  @Matches(ISO_WITH_ZONE, INVALID)
  @IsISO8601({ strict: true }, INVALID)
  from: string;

  @Matches(ISO_WITH_ZONE, INVALID)
  @IsISO8601({ strict: true }, INVALID)
  to: string;

  /** Múi giờ để chia ngày (S1) và kiểm "không sau hôm nay" (S1, S2; mặc định `Asia/Ho_Chi_Minh`). */
  @IsOptional()
  @Validate(IanaTimeZone, INVALID)
  @MaxLength(64, INVALID)
  @IsString(INVALID)
  tz?: string;
}

/** S1. GET /admin/dashboard. */
export class DashboardQuery extends DashboardRangeQuery {}

/** S2. GET /admin/dashboard/diagnoses (US-03, OQ-64). */
export class DashboardDiagnosesQuery extends DashboardRangeQuery {
  @IsOptional()
  @IsIn(RESULT_TYPES, INVALID)
  resultType?: ResultType;

  @IsOptional()
  @Max(Number.MAX_SAFE_INTEGER, INVALID)
  @Min(1, INVALID)
  @IsInt(INVALID)
  @Type(() => Number)
  cropId?: number;

  /** Bệnh của nhãn hạng 1. */
  @IsOptional()
  @Max(Number.MAX_SAFE_INTEGER, INVALID)
  @Min(1, INVALID)
  @IsInt(INVALID)
  @Type(() => Number)
  diseaseId?: number;

  @IsOptional()
  @Max(Number.MAX_SAFE_INTEGER, INVALID)
  @Min(1, INVALID)
  @IsInt(INVALID)
  @Type(() => Number)
  page: number = 1;

  @IsOptional()
  @Max(DASHBOARD_PAGE_SIZE_MAX, INVALID)
  @Min(1, INVALID)
  @IsInt(INVALID)
  @Type(() => Number)
  pageSize: number = DASHBOARD_PAGE_SIZE_DEFAULT;
}

export interface CropRef {
  id: number;
  code: string;
  name: string;
}

/** S1 (Bảng 4.12, OQ-63). */
export interface DashboardOverview {
  range: { from: string; to: string; previousFrom: string; tz: string };
  users: {
    newUsers: {
      current: number;
      previous: number;
      changePercent: number | null;
    };
    activeUsers: number;
  };
  diagnoses: {
    total: number;
    daily: { date: string; count: number }[];
    byResult: Record<ResultType, number>;
    byCrop: { crop: CropRef; count: number }[];
    topDiseases: {
      disease: { id: number; name: string };
      crop: CropRef;
      count: number;
    }[];
  };
  model: {
    avgConfidence: number | null;
    uncertainRate: number | null;
    avgResponseMs: number | null;
    modelVersion: string | null;
  };
  content: {
    publishedTotal: number;
    publishedByCrop: { crop: CropRef; count: number }[];
  };
}

/** Một lượt ở S2 (BR-03, OQ-64): không có thông tin người dùng, cây trồng. */
export interface DashboardDiagnosisItem {
  id: number;
  createdAt: Date;
  resultType: ResultType;
  /** Xác suất hạng 1. */
  probability: number;
  crop: CropRef;
  /** Nhãn hạng 1; `disease = null` khi nhãn là HEALTHY. */
  topLabel: {
    labelType: 'DISEASE' | 'HEALTHY';
    disease: { id: number; name: string } | null;
  };
  /** Ảnh đã chỉnh (ảnh gửi mô hình); `null` khi người dùng đã xoá lượt (history BR-09). */
  imageUrl: string | null;
  deleted: boolean;
}

export interface DashboardDiagnosisPage {
  items: DashboardDiagnosisItem[];
  page: number;
  pageSize: number;
  total: number;
}
