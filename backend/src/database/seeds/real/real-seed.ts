import { In, IsNull, Not, type EntityManager } from 'typeorm';
import type { StorageService } from '../../../common/storage/storage.service.js';
import { Crop } from '../../../modules/catalog/entities/crop.entity.js';
import { DiseaseImage } from '../../../modules/catalog/entities/disease-image.entity.js';
import { Disease } from '../../../modules/catalog/entities/disease.entity.js';
import { ModelLabel } from '../../../modules/catalog/entities/model-label.entity.js';
import type { RealDataSet, RealDisease } from './real-data.js';
import { loadLocalImage } from './real-images.js';

export interface RealSeedOptions {
  /**
   * Công khai mọi bệnh đủ điều kiện (catalog BR-06), bất kể cột status trong file
   * (Dương chốt 26/11: công khai cả 26 bệnh). Không bật thì theo cột status.
   */
  publish: boolean;
  imagesDir: string;
  maxBytes: number;
  storage: StorageService;
  /** Khoá ảnh đã lưu trong lượt này, để nơi gọi xoá nếu giao dịch thất bại. */
  savedKeys: string[];
  /**
   * Mã nhãn bệnh (vd `Apple_3`) cần thay ảnh minh hoạ đang có bằng ảnh trong `imagesDir`
   * (`--replace-images`, thêm 10/12 khi Dương đổi ảnh Ghẻ táo). Không có thì giữ ảnh đang có.
   */
  replaceImages?: ReadonlySet<string>;
  /** Khoá ảnh cũ bị thay, để nơi gọi xoá khỏi kho sau khi giao dịch thành công. */
  replacedKeys?: string[];
}

export interface RealSeedResult {
  cropsCreated: number;
  cropsUpdated: number;
  diseasesCreated: number;
  diseasesUpdated: number;
  diseasesPublished: number;
  labelsCreated: number;
  labelsUpdated: number;
  labelsDeactivated: number;
  imagesSaved: number;
  /** Số bệnh được thay ảnh minh hoạ theo `replaceImages`. */
  imagesReplaced: number;
  /** Ảnh đã có trong CSDL được ghi thêm chú thích tiếng Anh (TD-41). */
  captionsTranslated: number;
  warnings: string[];
}

/** catalog BR-06: chỉ công khai khi có mô tả ngắn, triệu chứng, biện pháp xử lý. */
export function canPublish(
  d: Pick<RealDisease, 'summary' | 'symptoms' | 'treatment'>,
): boolean {
  return !!(d.summary && d.symptoms && d.treatment);
}

/** Mô tả kèm dòng ghi công ảnh ở cuối (OQ-73), không nối hai lần. */
function withCredit(
  description: string | null,
  credit: string | null,
): string | null {
  return credit && !(description ?? '').includes(credit)
    ? [description, credit].filter(Boolean).join('\n')
    : description;
}

/** Ghi đè trường khi file có giá trị; ô trống giữ giá trị trong CSDL. */
function pickDefined<T extends object>(values: Partial<T>): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).filter(([, v]) => v !== null && v !== undefined),
  ) as Partial<T>;
}

/**
 * Nạp dữ liệu thật vào CSDL (TD-37). Chạy trong giao dịch của nơi gọi; chạy lại nhiều lần được:
 * - loại cây theo mã, bệnh theo (loại cây, tên), nhãn theo `class_code`;
 * - ô có giá trị thì ghi đè, ô trống giữ nguyên; trạng thái bệnh chỉ nâng lên Công khai, không hạ;
 * - ảnh chỉ nạp khi loại cây chưa có ảnh, bệnh chưa có ảnh minh hoạ nào; riêng bệnh có mã trong
 *   `replaceImages` thì xoá ảnh đang có rồi nạp lại từ file (thiếu file thì báo lỗi, không ghi gì);
 * - nhãn đang dùng của các loại cây trong file mà không có trong file (vd nhãn mẫu dev) bị ngừng dùng;
 * - có bản tiếng Anh (TD-41) thì ghi các cột `*_en` theo cùng quy tắc; ảnh bệnh đã có trong CSDL
 *   được ghi thêm `caption_en` khi chú thích tiếng Việt còn đúng như file (chưa bị quản trị viên sửa).
 */
export async function runRealSeed(
  manager: EntityManager,
  data: RealDataSet,
  options: RealSeedOptions,
): Promise<RealSeedResult> {
  const result: RealSeedResult = {
    cropsCreated: 0,
    cropsUpdated: 0,
    diseasesCreated: 0,
    diseasesUpdated: 0,
    diseasesPublished: 0,
    labelsCreated: 0,
    labelsUpdated: 0,
    labelsDeactivated: 0,
    imagesSaved: 0,
    imagesReplaced: 0,
    captionsTranslated: 0,
    warnings: [],
  };
  const saveImage = async (
    subdir: 'crops' | 'diseases',
    stem: string,
  ): Promise<string | null> => {
    const img = await loadLocalImage(
      options.imagesDir,
      subdir,
      stem,
      options.maxBytes,
    );
    if (!img.ok) {
      result.warnings.push(`Bỏ qua ảnh ${subdir}/${stem}: ${img.reason}`);
      return null;
    }
    const stored = await options.storage.saveImage(img.buffer, subdir);
    options.savedKeys.push(stored.key);
    result.imagesSaved++;
    return stored.key;
  };

  // 1. Loại cây
  const crops = manager.getRepository(Crop);
  const cropIdByKey = new Map<string, number>();
  for (const c of data.crops) {
    const fields = pickDefined<Crop>({
      name: c.name,
      description: withCredit(c.description, c.imageCredit),
      careGuide: c.careGuide,
      nameEn: c.en?.name,
      descriptionEn: c.en
        ? withCredit(c.en.description, c.imageUrl ? c.en.imageCredit : null)
        : null,
      careGuideEn: c.en?.careGuide,
      wateringIntervalDays: c.wateringIntervalDays,
      fertilizingIntervalDays: c.fertilizingIntervalDays,
      status: c.status,
    });
    let crop = await crops.findOneBy({ code: c.code });
    if (!crop) {
      const inserted = await crops.insert({ code: c.code, ...fields });
      crop = await crops.findOneByOrFail({
        id: inserted.identifiers[0].id as number,
      });
      result.cropsCreated++;
    } else {
      await crops.update(crop.id, fields);
      result.cropsUpdated++;
    }
    cropIdByKey.set(c.key, crop.id);
    if (!crop.imageUrl && c.imageUrl) {
      const key = await saveImage('crops', c.key);
      if (key) await crops.update(crop.id, { imageUrl: key });
    }
  }

  // 2. Bệnh
  const diseases = manager.getRepository(Disease);
  const diseaseIdByLabel = new Map<string, number>();
  const now = Date.now();
  for (const [index, d] of data.diseases.entries()) {
    const cropId = cropIdByKey.get(d.cropKey) as number;
    const wantPublish = options.publish || d.status === 'PUBLISHED';
    const publishable = canPublish(d);
    if (wantPublish && !publishable) {
      result.warnings.push(
        `Bệnh "${d.name}" thiếu mô tả ngắn, triệu chứng hoặc cách xử lý: để Nháp (catalog BR-06)`,
      );
    }
    const content = pickDefined<Disease>({
      pathogen: d.pathogen,
      pathogenGroup: d.pathogenGroup,
      severity: d.severity,
      summary: d.summary,
      symptoms: d.symptoms,
      causes: d.causes,
      prevention: d.prevention,
      treatment: d.treatment,
      recheckDays: d.recheckDays,
      nameEn: d.en?.name,
      pathogenEn: d.en?.pathogen,
      summaryEn: d.en?.summary,
      symptomsEn: d.en?.symptoms,
      causesEn: d.en?.causes,
      preventionEn: d.en?.prevention,
      treatmentEn: d.en?.treatment,
    });
    // Lệch nhau 1 phút để thứ tự theo published_at (disease_library BR-03) ổn định theo file.
    const publishedAt = new Date(now - index * 60_000);
    let disease = await diseases.findOneBy({ cropId, name: d.name });
    if (!disease) {
      const status =
        wantPublish && publishable
          ? 'PUBLISHED'
          : d.status === 'PUBLISHED'
            ? 'DRAFT'
            : d.status;
      const inserted = await diseases.insert({
        cropId,
        name: d.name,
        ...content,
        isFeatured: d.isFeatured,
        status,
        publishedAt: status === 'PUBLISHED' ? publishedAt : null,
      });
      disease = await diseases.findOneByOrFail({
        id: inserted.identifiers[0].id as number,
      });
      result.diseasesCreated++;
      if (status === 'PUBLISHED') result.diseasesPublished++;
    } else {
      const promote = wantPublish && publishable && disease.status === 'DRAFT';
      await diseases.update(disease.id, {
        ...content,
        ...(d.isFeatured ? { isFeatured: true } : {}),
        ...(promote
          ? {
              status: 'PUBLISHED' as const,
              publishedAt: disease.publishedAt ?? publishedAt,
            }
          : {}),
      });
      result.diseasesUpdated++;
      if (promote) result.diseasesPublished++;
    }
    diseaseIdByLabel.set(d.labelCode, disease.id);
  }

  // 3. Nhãn mô hình: ngừng dùng nhãn lạ trước để không vướng chỉ mục duy nhất (catalog BR-17).
  const labels = manager.getRepository(ModelLabel);
  const fileCodes = data.labels.map((l) => l.classCode);
  const cropIds = [...cropIdByKey.values()];
  const stale = await labels.update(
    { cropId: In(cropIds), classCode: Not(In(fileCodes)), isActive: true },
    { isActive: false },
  );
  result.labelsDeactivated = stale.affected ?? 0;
  for (const l of data.labels) {
    const fields = {
      labelType: l.labelType,
      cropId: cropIdByKey.get(l.cropKey) as number,
      diseaseId: l.diseaseLabelCode
        ? (diseaseIdByLabel.get(l.diseaseLabelCode) as number)
        : null,
      isActive: true,
    };
    const existing = await labels.findOneBy({ classCode: l.classCode });
    if (!existing) {
      await labels.insert({ classCode: l.classCode, ...fields });
      result.labelsCreated++;
    } else {
      await labels.update(existing.id, fields);
      result.labelsUpdated++;
    }
  }

  // 4. Ảnh minh hoạ bệnh: chỉ nạp cho bệnh chưa có ảnh nào, hoặc bệnh cần thay ảnh.
  const images = manager.getRepository(DiseaseImage);
  const byDisease = new Map<string, typeof data.images>();
  for (const img of data.images) {
    byDisease.set(img.diseaseLabelCode, [
      ...(byDisease.get(img.diseaseLabelCode) ?? []),
      img,
    ]);
  }
  for (const [labelCode, list] of byDisease) {
    const diseaseId = diseaseIdByLabel.get(labelCode) as number;
    const replace = options.replaceImages?.has(labelCode) ?? false;
    if (replace) {
      const old = await images.find({
        select: { id: true, imageUrl: true },
        where: { diseaseId },
      });
      await images.delete({ diseaseId });
      options.replacedKeys?.push(...old.map((o) => o.imageUrl));
      result.imagesReplaced++;
    } else if (await images.existsBy({ diseaseId })) {
      // Ảnh đã nạp từ trước: chỉ ghi thêm chú thích tiếng Anh cho đúng ảnh của file (TD-41).
      for (const img of list) {
        if (!img.captionEn) continue;
        const updated = await images.update(
          {
            diseaseId,
            sortOrder: img.sortOrder,
            caption: img.caption ?? IsNull(),
          },
          { captionEn: img.captionEn },
        );
        result.captionsTranslated += updated.affected ?? 0;
      }
      continue;
    }
    for (const img of [...list].sort((a, b) => a.sortOrder - b.sortOrder)) {
      const key = await saveImage('diseases', img.fileStem);
      if (!key && replace) {
        throw new Error(
          `Không thay được ảnh của ${labelCode}: thiếu file diseases/${img.fileStem}.jpg|png`,
        );
      }
      if (!key) continue;
      await images.insert({
        diseaseId,
        imageUrl: key,
        caption: img.caption,
        captionEn: img.captionEn,
        sortOrder: img.sortOrder,
      });
    }
  }

  return result;
}
