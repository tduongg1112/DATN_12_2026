import type { EntityManager } from 'typeorm';
import type { AppException } from '../../../common/exceptions/app.exception.js';
import type { LocalizedText } from '../../../common/i18n/locale.js';
import { Crop } from '../entities/crop.entity.js';
import { Disease } from '../entities/disease.entity.js';
import { ModelLabel } from '../entities/model-label.entity.js';
import {
  CATALOG_MESSAGES as M,
  CATALOG_MESSAGES_EN as EN,
  PG_UNIQUE_VIOLATION,
  conflict,
  pgError,
} from './catalog-messages.js';

/** C4 6.2: câu kèm tên bệnh; bản tiếng Anh dùng tên tiếng Anh, chưa có thì tên tiếng Việt (TD-40). */
function assignedToDisease(disease: Disease): LocalizedText {
  return {
    vi: M.LABEL_ASSIGNED_TO_DISEASE(disease.name),
    en: EN.LABEL_ASSIGNED_TO_DISEASE(disease.nameEn ?? disease.name),
  };
}

function assignedToCrop(crop: Crop): LocalizedText {
  return {
    vi: M.LABEL_ASSIGNED_TO_CROP(crop.name),
    en: EN.LABEL_ASSIGNED_TO_CROP(crop.nameEn ?? crop.name),
  };
}

function otherCrop(crop: Crop): LocalizedText {
  return {
    vi: M.LABEL_OTHER_CROP(crop.name),
    en: EN.LABEL_OTHER_CROP(crop.nameEn ?? crop.name),
  };
}

/** Ràng buộc duy nhất của `model_labels.class_code`. */
export const LABEL_CLASS_CODE_CONSTRAINT = 'uq_model_labels_class_code';

/** Đích của một mã lớp: bệnh (nhãn `DISEASE`) hoặc lớp khoẻ mạnh của loại cây (`HEALTHY`). */
export type LabelTarget =
  | { kind: 'DISEASE'; diseaseId: number; cropId: number }
  | { kind: 'HEALTHY'; cropId: number };

/**
 * Gán mã lớp `classCode` cho đích, hoặc bỏ gán khi `null` (api_catalog.md "Gán mã lớp mô
 * hình"; OQ-55, chốt 25/11). Chạy trong giao dịch của bên gọi (BR-10).
 *
 * - Mã đang gán (`is_active`) cho chỗ khác: 409 `LABEL_ASSIGNED` (C4 6.2).
 * - Mã đã tắt của loại cây khác: 409 `LABEL_OTHER_CROP`.
 * - Mã cũ của đích bị thay hoặc bỏ: chỉ tắt (`is_active = false`), giữ `disease_id` để lịch
 *   sử chẩn đoán vẫn đọc được (BR-19). Tắt trước rồi mới bật mã mới, để không vướng hai chỉ
 *   mục duy nhất `ux_model_labels_*`.
 */
export async function assignLabel(
  manager: EntityManager,
  target: LabelTarget,
  classCode: string | null,
  field: string,
): Promise<void> {
  const labels = manager.getRepository(ModelLabel);
  const current = await labels
    .createQueryBuilder('l')
    .setLock('pessimistic_write')
    .where('l.isActive = true')
    .andWhere(
      target.kind === 'DISEASE'
        ? 'l.diseaseId = :diseaseId'
        : `l.cropId = :cropId AND l.labelType = 'HEALTHY'`,
      target.kind === 'DISEASE'
        ? { diseaseId: target.diseaseId }
        : { cropId: target.cropId },
    )
    .getOne();

  if (classCode === (current?.classCode ?? null)) return;

  let existing: ModelLabel | null = null;
  if (classCode !== null) {
    existing = await labels
      .createQueryBuilder('l')
      .setLock('pessimistic_write')
      .where('l.classCode = :classCode', { classCode })
      .getOne();
    if (existing?.isActive) {
      if (existing.labelType === 'DISEASE') {
        const disease = await manager.findOneByOrFail(Disease, {
          id: existing.diseaseId!,
        });
        throw conflict('LABEL_ASSIGNED', assignedToDisease(disease), field);
      }
      const crop = await manager.findOneByOrFail(Crop, {
        id: existing.cropId,
      });
      throw conflict('LABEL_ASSIGNED', assignedToCrop(crop), field);
    }
    if (existing && existing.cropId !== target.cropId) {
      const crop = await manager.findOneByOrFail(Crop, {
        id: existing.cropId,
      });
      throw conflict('LABEL_OTHER_CROP', otherCrop(crop), field);
    }
  }

  if (current) await labels.update(current.id, { isActive: false });
  if (classCode === null) return;

  const diseaseId = target.kind === 'DISEASE' ? target.diseaseId : null;
  if (existing) {
    await labels.update(existing.id, {
      labelType: target.kind,
      diseaseId,
      isActive: true,
    });
  } else {
    await labels.insert({
      classCode,
      labelType: target.kind,
      cropId: target.cropId,
      diseaseId,
      isActive: true,
    });
  }
}

/**
 * Hai yêu cầu cùng gán một mã lớp **chưa có dòng** cho hai đích khác nhau: cả hai qua kiểm
 * tra ở `assignLabel` (khoá `FOR UPDATE` không khoá được dòng chưa tồn tại), yêu cầu sau vấp
 * `uq_model_labels_class_code`. Gọi sau khi giao dịch đã huỷ: đọc lại nhãn mà yêu cầu kia vừa
 * ghi để trả 409 `LABEL_ASSIGNED` đúng câu C4 6.2, thay cho lỗi 500. Không phải lỗi này thì
 * trả `null` để bên gọi xử lý tiếp.
 */
export async function labelRaceConflict(
  manager: EntityManager,
  error: unknown,
  classCode: string | null | undefined,
  field: string,
): Promise<AppException | null> {
  const pg = pgError(error);
  if (
    pg?.code !== PG_UNIQUE_VIOLATION ||
    pg.constraint !== LABEL_CLASS_CODE_CONSTRAINT ||
    !classCode
  ) {
    return null;
  }
  const label = await manager.findOneBy(ModelLabel, { classCode });
  if (!label) return null;
  if (label.labelType === 'DISEASE' && label.diseaseId !== null) {
    const disease = await manager.findOneBy(Disease, { id: label.diseaseId });
    if (disease) {
      return conflict('LABEL_ASSIGNED', assignedToDisease(disease), field);
    }
  }
  const crop = await manager.findOneBy(Crop, { id: label.cropId });
  return crop ? conflict('LABEL_ASSIGNED', assignedToCrop(crop), field) : null;
}
