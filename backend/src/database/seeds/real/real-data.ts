import path from 'node:path';
import ExcelJS from 'exceljs';
import {
  CONTENT_MAX,
  CLASS_CODE_MAX,
  CROP_CODE_PATTERN,
  CROP_NAME_MAX,
  DAYS_MAX,
  DAYS_MIN,
  DESCRIPTION_MAX,
  DISEASE_NAME_MAX,
  PATHOGEN_MAX,
  SUMMARY_MAX,
} from '../../../modules/catalog/admin/dto/admin-catalog.dto.js';
import {
  CROP_STATUSES,
  type CropStatus,
} from '../../../modules/catalog/entities/crop.entity.js';
import {
  PATHOGEN_GROUPS,
  PUBLISH_STATUSES,
  SEVERITIES,
  type PathogenGroup,
  type PublishStatus,
  type Severity,
} from '../../../modules/catalog/entities/disease.entity.js';
import {
  LABEL_TYPES,
  type LabelType,
} from '../../../modules/catalog/entities/model-label.entity.js';

/*
 * Đọc file dữ liệu thật của nhóm (`data/data_vie.xlsx`, TD-37) theo đúng cấu trúc nhóm đã soạn:
 * sheet Crop, Disease, DiseaseImage, ModelMapping, References; tiêu đề cột ở dòng có ô đầu là tên
 * trường (dòng 4), dữ liệu từ dòng kế tiếp. Mã cây trong file (Rice, Maize, OtChuong…) là khoá tra,
 * đổi sang mã hệ thống (RICE, CORN, CHILI…) theo cột `source_code` của References.
 * Chỉ đọc và kiểm tra, không đụng CSDL: phần ghi ở `real-seed.ts`.
 *
 * Bản tiếng Anh (`data/data_eng.xlsx`, TD-41; docs/i18n/specs_i18n.md mục 4): cùng cấu trúc, chỉ
 * khác 3 tên cột mà parser đọc (`HEADERS`). Đọc bằng cùng parser (`locale = 'en'`), rồi
 * `mergeEnglish` đối chiếu với bản tiếng Việt theo mã và gắn phần chữ tiếng Anh vào.
 */

/** Ngôn ngữ của file dữ liệu. */
export type RealLocale = 'vi' | 'en';

/** Tên cột khác nhau giữa hai file (còn lại trùng tên). */
const HEADERS: Record<
  RealLocale,
  { displayName: string; watering: string; fertilizing: string }
> = {
  vi: {
    displayName: 'Tên hiển thị',
    watering: 'Chu kỳ tưới tham khảo (ngày)',
    fertilizing: 'Chu kỳ bón phân tham khảo (ngày)',
  },
  en: {
    displayName: 'Display name',
    watering: 'Reference watering interval (days)',
    fertilizing: 'Reference fertilizing interval (days)',
  },
};

/** Tiền tố dòng ghi công ảnh (OQ-73; bản tiếng Anh: docs/i18n/template_i18n.md mục 4). */
const CREDIT_PREFIX: Record<RealLocale, string> = { vi: 'Ảnh', en: 'Photo' };

/** Độ dài tối đa của chú thích ảnh (`disease_images.caption`). */
export const CAPTION_MAX = 255;

export interface RealCrop {
  /** Mã cây trong file, vd `Rice`. */
  key: string;
  /** Mã hệ thống, vd `RICE`. */
  code: string;
  name: string;
  description: string | null;
  careGuide: string | null;
  status: CropStatus;
  wateringIntervalDays: number | null;
  fertilizingIntervalDays: number | null;
  imageUrl: string | null;
  /** "Ảnh: <tác giả>, <giấy phép>" từ References; null nếu không có ảnh hoặc không ghi nguồn. */
  imageCredit: string | null;
  /** Bản tiếng Anh (TD-41); null khi không có file tiếng Anh. */
  en: RealCropEn | null;
}

export interface RealCropEn {
  name: string;
  description: string | null;
  careGuide: string | null;
  /** "Photo: <author>, <license>". */
  imageCredit: string | null;
}

export interface RealDiseaseEn {
  name: string;
  pathogen: string | null;
  summary: string | null;
  symptoms: string | null;
  causes: string | null;
  prevention: string | null;
  treatment: string | null;
}

export interface RealDisease {
  /** Mã nhãn trong file (vd `Rice_0`), dùng làm khoá tra ảnh và nội dung. */
  labelCode: string;
  cropKey: string;
  name: string;
  pathogen: string | null;
  pathogenGroup: PathogenGroup;
  severity: Severity;
  summary: string | null;
  symptoms: string | null;
  causes: string | null;
  prevention: string | null;
  treatment: string | null;
  recheckDays: number | null;
  isFeatured: boolean;
  status: PublishStatus;
  /** Bản tiếng Anh (TD-41); null khi không có file tiếng Anh. */
  en: RealDiseaseEn | null;
}

export interface RealLabel {
  classCode: string;
  cropKey: string;
  labelType: LabelType;
  /** Mã nhãn của bệnh, null với nhãn HEALTHY. */
  diseaseLabelCode: string | null;
}

export interface RealDiseaseImage {
  diseaseLabelCode: string;
  imageUrl: string;
  /** Chú thích đã nối nguồn ảnh. */
  caption: string | null;
  sortOrder: number;
  /** Tên file (không đuôi) trong `data/images/diseases/`, vd `Rice_0` hoặc `Rice_0-2`. */
  fileStem: string;
  /** Chú thích tiếng Anh đã nối nguồn ảnh (TD-41); null khi không có file tiếng Anh. */
  captionEn: string | null;
}

export interface RealDataSet {
  crops: RealCrop[];
  diseases: RealDisease[];
  labels: RealLabel[];
  images: RealDiseaseImage[];
}

export interface RealDataIssue {
  sheet: string;
  /** Số dòng Excel. */
  row: number;
  column?: string;
  message: string;
}

export class RealDataError extends Error {
  constructor(readonly issues: RealDataIssue[]) {
    super(
      `File dữ liệu thật có ${issues.length} lỗi:\n` +
        issues.map(formatIssue).join('\n'),
    );
    this.name = 'RealDataError';
  }
}

export function formatIssue(i: RealDataIssue): string {
  return `  - ${i.sheet} dòng ${i.row}${i.column ? `, cột ${i.column}` : ''}: ${i.message}`;
}

// ------------------------------- đọc ô -------------------------------

type Cell = ExcelJS.CellValue;

/** Đổi giá trị ô (chuỗi, số, rich text, hyperlink, công thức) thành chuỗi đã cắt khoảng trắng. */
export function cellText(value: Cell): string | null {
  if (value === null || value === undefined) return null;
  let text: string;
  if (typeof value === 'string') text = value;
  else if (typeof value === 'number' || typeof value === 'boolean')
    text = String(value);
  else if (value instanceof Date) text = value.toISOString();
  else if ('richText' in value)
    text = value.richText.map((r) => r.text).join('');
  else if ('hyperlink' in value) text = String(value.text ?? value.hyperlink);
  else if ('result' in value)
    text = value.result === undefined ? '' : String(value.result);
  else return null;
  // Excel lưu xuống dòng trong ô là \n hoặc \r\n.
  const trimmed = text.replace(/\r\n?/g, '\n').trim();
  return trimmed === '' ? null : trimmed;
}

interface SheetRow {
  row: number;
  get(column: string): string | null;
}

/**
 * Tìm dòng tiêu đề (ô đầu bằng `firstHeader`) trong 10 dòng đầu, rồi trả các dòng dữ liệu
 * không rỗng phía dưới, đọc theo tên cột.
 */
function readSheet(
  wb: ExcelJS.Workbook,
  name: string,
  firstHeader: string,
  issues: RealDataIssue[],
): SheetRow[] {
  const ws = wb.getWorksheet(name);
  if (!ws) {
    issues.push({ sheet: name, row: 0, message: 'Không có sheet này' });
    return [];
  }
  let headerRow = 0;
  for (let r = 1; r <= 10; r++) {
    if (cellText(ws.getRow(r).getCell(1).value) === firstHeader) {
      headerRow = r;
      break;
    }
  }
  if (!headerRow) {
    issues.push({
      sheet: name,
      row: 0,
      message: `Không tìm thấy dòng tiêu đề bắt đầu bằng "${firstHeader}"`,
    });
    return [];
  }
  const header = new Map<string, number>();
  ws.getRow(headerRow).eachCell((cell, col) => {
    const key = cellText(cell.value);
    if (key) header.set(key, col);
  });
  const rows: SheetRow[] = [];
  for (let r = headerRow + 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const values = [...header.values()].map((c) =>
      cellText(row.getCell(c).value),
    );
    if (values.every((v) => v === null)) continue;
    rows.push({
      row: r,
      get: (column) => {
        const c = header.get(column);
        return c === undefined ? null : cellText(row.getCell(c).value);
      },
    });
  }
  return rows;
}

// ---------------------------- kiểm tra trường ----------------------------

class Checker {
  constructor(
    private readonly issues: RealDataIssue[],
    private readonly sheet: string,
    private readonly row: number,
  ) {}

  error(message: string, column?: string): void {
    this.issues.push({ sheet: this.sheet, row: this.row, column, message });
  }

  required(value: string | null, column: string, max: number): string {
    if (!value) {
      this.error('Bắt buộc, đang để trống', column);
      return '';
    }
    return this.max(value, column, max) ?? '';
  }

  max(value: string | null, column: string, max: number): string | null {
    if (value && value.length > max)
      this.error(`Dài ${value.length} ký tự, tối đa ${max}`, column);
    return value;
  }

  oneOf<T extends string>(
    value: string | null,
    column: string,
    allowed: readonly T[],
  ): T {
    if (!value || !(allowed as readonly string[]).includes(value)) {
      this.error(
        `Giá trị "${value ?? ''}" không hợp lệ, chỉ nhận: ${allowed.join(', ')}`,
        column,
      );
      return allowed[0];
    }
    return value as T;
  }

  days(value: string | null, column: string): number | null {
    if (value === null) return null;
    const n = Number(value);
    if (!Number.isInteger(n) || n < DAYS_MIN || n > DAYS_MAX) {
      this.error(
        `"${value}" không phải số nguyên từ ${DAYS_MIN} đến ${DAYS_MAX}`,
        column,
      );
      return null;
    }
    return n;
  }
}

/** "CC BY 2.0 | https://..." → "CC BY 2.0". */
function licenseName(raw: string | null): string | null {
  if (!raw) return null;
  const name = raw.split('|')[0].trim();
  return name || null;
}

/**
 * Tên tác giả gọn để ghi công: bỏ phần sau "|", đoạn "See more at: …" và đường link dán kèm,
 * vd "Donald Groth, …, Bugwood.org - See more at: http://… | Wikimedia Commons" → "Donald Groth, …, Bugwood.org".
 */
export function cleanAuthor(raw: string | null): string | null {
  if (!raw) return null;
  const name = raw
    .split('|')[0]
    .replace(/\s*-?\s*See more at:.*$/i, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[\s,;:-]+$/, '')
    .trim();
  return name || null;
}

/**
 * "Ảnh: <tác giả>, <giấy phép>" (giấy phép CC yêu cầu ghi công, Dương chốt 26/11); bản tiếng Anh
 * "Photo: …" (TD-41).
 */
export function imageCredit(
  author: string | null,
  license: string | null,
  locale: RealLocale = 'vi',
): string | null {
  const parts = [cleanAuthor(author), licenseName(license)].filter(
    (p): p is string => !!p,
  );
  return parts.length ? `${CREDIT_PREFIX[locale]}: ${parts.join(', ')}` : null;
}

// ------------------------------- đọc file -------------------------------

interface ReferenceRow {
  /** Số dòng Excel, để báo lỗi. */
  row: number;
  entity: string;
  sourceCode: string | null;
  summary: string | null;
  credit: string | null;
  watering: string | null;
  fertilizing: string | null;
}

/** Đọc và kiểm tra workbook. Có lỗi thì ném `RealDataError` liệt kê đủ mọi lỗi. */
export function parseRealData(
  wb: ExcelJS.Workbook,
  locale: RealLocale = 'vi',
): RealDataSet {
  const issues: RealDataIssue[] = [];
  const H = HEADERS[locale];

  // References: mã hệ thống của cây, mô tả ngắn của bệnh, nguồn ảnh, chu kỳ tưới/bón.
  const refs = new Map<string, ReferenceRow>();
  for (const r of readSheet(wb, 'References', 'entity', issues)) {
    const code = r.get('reference_code');
    const entity = r.get('entity');
    if (!code || !entity) continue;
    refs.set(`${entity}:${code}`, {
      row: r.row,
      entity,
      sourceCode: r.get('source_code'),
      summary: r.get('summary'),
      credit: imageCredit(
        r.get('author_credit'),
        r.get('image_license'),
        locale,
      ),
      watering: r.get(H.watering),
      fertilizing: r.get(H.fertilizing),
    });
  }

  // Crop
  const crops: RealCrop[] = [];
  const cropKeys = new Set<string>();
  for (const r of readSheet(wb, 'Crop', 'code', issues)) {
    const c = new Checker(issues, 'Crop', r.row);
    const key = c.required(r.get('code'), 'code', 30);
    const ref = refs.get(`Crop:${key}`);
    const code = ref?.sourceCode ?? '';
    if (!ref)
      c.error(
        `Không có dòng References (entity = Crop) cho mã "${key}"`,
        'code',
      );
    else if (!CROP_CODE_PATTERN.test(code))
      c.error(
        `Mã hệ thống "${code}" (References.source_code) phải là chữ in hoa, số, dấu gạch dưới`,
        'code',
      );
    if (cropKeys.has(key)) c.error(`Mã cây "${key}" bị trùng`, 'code');
    cropKeys.add(key);
    const imageUrl = r.get('image_url');
    crops.push({
      key,
      code,
      name: c.required(r.get('name'), 'name', CROP_NAME_MAX),
      description: c.max(r.get('description'), 'description', DESCRIPTION_MAX),
      careGuide: c.max(r.get('care_guide'), 'care_guide', CONTENT_MAX),
      status: c.oneOf(r.get('status') ?? 'ACTIVE', 'status', CROP_STATUSES),
      wateringIntervalDays: new Checker(
        issues,
        'References',
        ref?.row ?? 0,
      ).days(ref?.watering ?? null, H.watering),
      fertilizingIntervalDays: new Checker(
        issues,
        'References',
        ref?.row ?? 0,
      ).days(ref?.fertilizing ?? null, H.fertilizing),
      imageUrl,
      imageCredit: imageUrl ? (ref?.credit ?? null) : null,
      en: null,
    });
  }
  const cropNames = new Set<string>();
  for (const crop of crops) {
    if (cropNames.has(crop.name))
      issues.push({
        sheet: 'Crop',
        row: 0,
        message: `Tên cây "${crop.name}" bị trùng`,
      });
    cropNames.add(crop.name);
  }

  // ModelMapping: nhãn đầu ra của mô hình và dòng bệnh tương ứng.
  const labels: RealLabel[] = [];
  const mappingByDataRow = new Map<
    number,
    { labelCode: string; cropKey: string; name: string | null; row: number }
  >();
  const classCodes = new Set<string>();
  const healthyCrops = new Set<string>();
  for (const r of readSheet(wb, 'ModelMapping', 'crop_code', issues)) {
    const c = new Checker(issues, 'ModelMapping', r.row);
    const cropKey = c.required(r.get('crop_code'), 'crop_code', 30);
    if (cropKey && !cropKeys.has(cropKey))
      c.error(`Mã cây "${cropKey}" không có trong sheet Crop`, 'crop_code');
    const classCode = c.required(
      r.get('class_code'),
      'class_code',
      CLASS_CODE_MAX,
    );
    if (classCodes.has(classCode))
      c.error(`class_code "${classCode}" bị trùng`, 'class_code');
    classCodes.add(classCode);
    const labelType = c.oneOf(r.get('label_type'), 'label_type', LABEL_TYPES);
    const diseaseCode = r.get('disease_code');
    const dataRow = r.get('disease_data_row');
    if (labelType === 'HEALTHY') {
      if (diseaseCode)
        c.error('Nhãn HEALTHY không được gắn bệnh', 'disease_code');
      if (healthyCrops.has(cropKey))
        c.error(
          `Loại cây "${cropKey}" có hơn một nhãn HEALTHY (catalog BR-17)`,
          'label_type',
        );
      healthyCrops.add(cropKey);
      labels.push({ classCode, cropKey, labelType, diseaseLabelCode: null });
      continue;
    }
    if (!diseaseCode)
      c.error('Nhãn DISEASE phải có disease_code', 'disease_code');
    const n = Number(dataRow);
    if (!Number.isInteger(n) || n < 1) {
      c.error(
        `disease_data_row "${dataRow ?? ''}" không hợp lệ`,
        'disease_data_row',
      );
    } else if (mappingByDataRow.has(n)) {
      c.error(
        `disease_data_row ${n} đã dùng cho nhãn khác`,
        'disease_data_row',
      );
    } else {
      mappingByDataRow.set(n, {
        labelCode: diseaseCode ?? '',
        cropKey,
        name: r.get(H.displayName),
        row: r.row,
      });
    }
    labels.push({
      classCode,
      cropKey,
      labelType,
      diseaseLabelCode: diseaseCode,
    });
  }

  // Disease: dòng dữ liệu thứ i nối với ModelMapping.disease_data_row = i.
  const diseases: RealDisease[] = [];
  const diseaseNames = new Set<string>();
  const diseaseRows = readSheet(wb, 'Disease', 'Cropid', issues);
  diseaseRows.forEach((r, index) => {
    const c = new Checker(issues, 'Disease', r.row);
    const dataRow = index + 1;
    const link = mappingByDataRow.get(dataRow);
    const cropKey = c.required(r.get('Cropid'), 'Cropid', 30);
    const name = c.required(r.get('name'), 'name', DISEASE_NAME_MAX);
    if (!link) {
      c.error(
        `Không có nhãn nào trong ModelMapping trỏ tới dòng dữ liệu ${dataRow}`,
      );
      return;
    }
    if (link.cropKey !== cropKey)
      c.error(
        `Cropid "${cropKey}" khác crop_code "${link.cropKey}" ở ModelMapping dòng ${link.row}`,
        'Cropid',
      );
    if (link.name && link.name !== name)
      c.error(
        `Tên "${name}" khác "${H.displayName}" ở ModelMapping dòng ${link.row} ("${link.name}")`,
        'name',
      );
    const nameKey = `${cropKey}:${name}`;
    if (diseaseNames.has(nameKey))
      c.error(
        `Tên bệnh "${name}" bị trùng trong cùng loại cây (catalog BR-05)`,
        'name',
      );
    diseaseNames.add(nameKey);
    const ref = refs.get(`Disease:${link.labelCode}`);
    const featured = r.get('is_featured') ?? '0';
    if (featured !== '0' && featured !== '1')
      c.error(`is_featured "${featured}" chỉ nhận 0 hoặc 1`, 'is_featured');
    diseases.push({
      labelCode: link.labelCode,
      cropKey,
      name,
      pathogen: c.max(r.get('pathogen'), 'pathogen', PATHOGEN_MAX),
      pathogenGroup: c.oneOf(
        r.get('pathogen_group'),
        'pathogen_group',
        PATHOGEN_GROUPS,
      ),
      severity: c.oneOf(r.get('severity'), 'severity', SEVERITIES),
      summary: new Checker(issues, 'References', ref?.row ?? 0).max(
        ref?.summary ?? null,
        'summary',
        SUMMARY_MAX,
      ),
      symptoms: c.max(r.get('symptoms'), 'symptoms', CONTENT_MAX),
      causes: c.max(r.get('causes'), 'causes', CONTENT_MAX),
      prevention: c.max(r.get('prevention'), 'prevention', CONTENT_MAX),
      treatment: c.max(r.get('treatment'), 'treatment', CONTENT_MAX),
      recheckDays: c.days(r.get('recheckDays'), 'recheckDays'),
      isFeatured: featured === '1',
      status: c.oneOf(r.get('status') ?? 'DRAFT', 'status', PUBLISH_STATUSES),
      en: null,
    });
  });
  for (const [dataRow, link] of mappingByDataRow) {
    if (dataRow > diseaseRows.length)
      issues.push({
        sheet: 'ModelMapping',
        row: link.row,
        column: 'disease_data_row',
        message: `Sheet Disease chỉ có ${diseaseRows.length} dòng dữ liệu, không có dòng ${dataRow}`,
      });
  }

  // DiseaseImage
  const images: RealDiseaseImage[] = [];
  const diseaseCodes = new Set(diseases.map((d) => d.labelCode));
  const perDisease = new Map<string, number>();
  for (const r of readSheet(wb, 'DiseaseImage', 'Diseaseid', issues)) {
    const c = new Checker(issues, 'DiseaseImage', r.row);
    const code = c.required(r.get('Diseaseid'), 'Diseaseid', 50);
    if (code && !diseaseCodes.has(code))
      c.error(`Mã "${code}" không phải mã nhãn của bệnh nào`, 'Diseaseid');
    const imageUrl = c.required(r.get('image_url'), 'image_url', 2000);
    const order = Number(r.get('sort_order') ?? '0');
    if (!Number.isInteger(order) || order < 0)
      c.error(
        `sort_order "${r.get('sort_order') ?? ''}" phải là số nguyên ≥ 0`,
        'sort_order',
      );
    const credit = refs.get(`Disease:${code}`)?.credit ?? null;
    const caption =
      [r.get('caption'), credit].filter(Boolean).join(' · ') || null;
    c.max(caption, 'caption (đã nối nguồn ảnh)', CAPTION_MAX);
    const n = (perDisease.get(code) ?? 0) + 1;
    perDisease.set(code, n);
    images.push({
      diseaseLabelCode: code,
      imageUrl,
      caption,
      sortOrder: Number.isInteger(order) ? order : 0,
      fileStem: n === 1 ? code : `${code}-${n}`,
      captionEn: null,
    });
  }

  if (issues.length) throw new RealDataError(issues);
  return { crops, diseases, labels, images };
}

/**
 * Đối chiếu bản tiếng Anh với bản tiếng Việt theo mã (TD-41) rồi gắn phần chữ tiếng Anh vào bản
 * tiếng Việt. Cột không dịch (mã, trạng thái, mức độ, nhóm tác nhân, số ngày, ảnh, nhãn) phải trùng;
 * lệch thì ném `RealDataError` liệt kê đủ, không ghi gì. `label` là tên file để báo lỗi.
 */
export function mergeEnglish(
  vi: RealDataSet,
  en: RealDataSet,
  label = 'data_eng.xlsx',
): RealDataSet {
  const issues: RealDataIssue[] = [];
  const report = (sheet: string, message: string) =>
    issues.push({ sheet: `${label} · ${sheet}`, row: 0, message });
  const compare = (
    sheet: string,
    what: string,
    fields: [string, unknown, unknown][],
  ) => {
    for (const [field, a, b] of fields) {
      if (a !== b) {
        report(
          sheet,
          `${what}, cột ${field}: bản tiếng Việt "${String(a)}", bản tiếng Anh "${String(b)}"`,
        );
      }
    }
  };
  const sameKeys = <T>(
    sheet: string,
    what: string,
    viItems: T[],
    enItems: T[],
    keyOf: (item: T) => string,
  ): Map<string, T> => {
    const enByKey = new Map(enItems.map((x) => [keyOf(x), x]));
    const viKeys = new Set(viItems.map(keyOf));
    for (const k of viKeys) {
      if (!enByKey.has(k))
        report(sheet, `Thiếu ${what} "${k}" có trong bản tiếng Việt`);
    }
    for (const k of enByKey.keys()) {
      if (!viKeys.has(k))
        report(sheet, `Thừa ${what} "${k}" không có trong bản tiếng Việt`);
    }
    return enByKey;
  };

  const crops = sameKeys('Crop', 'mã cây', vi.crops, en.crops, (c) => c.key);
  for (const c of vi.crops) {
    const e = crops.get(c.key);
    if (!e) continue;
    compare('Crop', `Mã cây "${c.key}"`, [
      ['code', c.code, e.code],
      ['status', c.status, e.status],
      ['image_url', c.imageUrl, e.imageUrl],
      ['tưới (ngày)', c.wateringIntervalDays, e.wateringIntervalDays],
      ['bón (ngày)', c.fertilizingIntervalDays, e.fertilizingIntervalDays],
    ]);
  }

  const diseases = sameKeys(
    'Disease',
    'mã nhãn bệnh',
    vi.diseases,
    en.diseases,
    (d) => d.labelCode,
  );
  for (const d of vi.diseases) {
    const e = diseases.get(d.labelCode);
    if (!e) continue;
    compare('Disease', `Bệnh "${d.labelCode}"`, [
      ['Cropid', d.cropKey, e.cropKey],
      ['pathogen_group', d.pathogenGroup, e.pathogenGroup],
      ['severity', d.severity, e.severity],
      ['recheckDays', d.recheckDays, e.recheckDays],
      ['is_featured', d.isFeatured, e.isFeatured],
      ['status', d.status, e.status],
    ]);
  }

  const labels = sameKeys(
    'ModelMapping',
    'class_code',
    vi.labels,
    en.labels,
    (l) => l.classCode,
  );
  for (const l of vi.labels) {
    const e = labels.get(l.classCode);
    if (!e) continue;
    compare('ModelMapping', `Nhãn "${l.classCode}"`, [
      ['crop_code', l.cropKey, e.cropKey],
      ['label_type', l.labelType, e.labelType],
      ['disease_code', l.diseaseLabelCode, e.diseaseLabelCode],
    ]);
  }

  const images = sameKeys(
    'DiseaseImage',
    'ảnh',
    vi.images,
    en.images,
    (i) => i.fileStem,
  );
  for (const i of vi.images) {
    const e = images.get(i.fileStem);
    if (!e) continue;
    compare('DiseaseImage', `Ảnh "${i.fileStem}"`, [
      ['image_url', i.imageUrl, e.imageUrl],
      ['sort_order', i.sortOrder, e.sortOrder],
    ]);
  }

  if (issues.length) throw new RealDataError(issues);
  return {
    crops: vi.crops.map((c) => {
      const e = crops.get(c.key)!;
      return {
        ...c,
        en: {
          name: e.name,
          description: e.description,
          careGuide: e.careGuide,
          imageCredit: e.imageCredit,
        },
      };
    }),
    diseases: vi.diseases.map((d) => {
      const e = diseases.get(d.labelCode)!;
      return {
        ...d,
        en: {
          name: e.name,
          pathogen: e.pathogen,
          summary: e.summary,
          symptoms: e.symptoms,
          causes: e.causes,
          prevention: e.prevention,
          treatment: e.treatment,
        },
      };
    }),
    labels: vi.labels,
    images: vi.images.map((i) => ({
      ...i,
      captionEn: images.get(i.fileStem)!.caption,
    })),
  };
}

async function loadWorkbook(file: string): Promise<ExcelJS.Workbook> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  return wb;
}

/**
 * Đọc file .xlsx từ đĩa. Có `englishFile` thì đọc thêm bản tiếng Anh, lỗi của file đó báo kèm tên
 * file (TD-41).
 */
export async function readRealDataFile(
  file: string,
  englishFile?: string | null,
): Promise<RealDataSet> {
  const vi = parseRealData(await loadWorkbook(file));
  if (!englishFile) return vi;
  const label = path.basename(englishFile);
  let en: RealDataSet;
  try {
    en = parseRealData(await loadWorkbook(englishFile), 'en');
  } catch (err) {
    if (err instanceof RealDataError) {
      throw new RealDataError(
        err.issues.map((i) => ({ ...i, sheet: `${label} · ${i.sheet}` })),
      );
    }
    throw err;
  }
  return mergeEnglish(vi, en, label);
}
