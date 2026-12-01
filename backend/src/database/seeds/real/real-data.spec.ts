import ExcelJS from 'exceljs';
import { describe, expect, it } from 'vitest';
import {
  cleanAuthor,
  imageCredit,
  mergeEnglish,
  parseRealData,
  RealDataError,
  type RealDataIssue,
} from './real-data.js';
import { wikimediaThumbnailUrl } from './real-images.js';
import { canPublish } from './real-seed.js';

type Rows = (string | number | null)[][];

/** Sheet giống file của nhóm: dòng 1–3 là tiêu đề/ghi chú, dòng 4 là tên cột. */
function addSheet(wb: ExcelJS.Workbook, name: string, header: string[], rows: Rows) {
  const ws = wb.addWorksheet(name);
  ws.getRow(1).getCell(1).value = `Sheet ${name}`;
  ws.getRow(2).getCell(1).value = 'Ghi chú';
  const write = (rowNo: number, values: (string | number | null)[]) =>
    values.forEach((v, c) => {
      ws.getRow(rowNo).getCell(c + 1).value = v;
    });
  write(4, header);
  rows.forEach((r, i) => write(5 + i, r));
}

interface Fixture {
  crop: Rows;
  disease: Rows;
  image: Rows;
  mapping: Rows;
  refs: Rows;
}

function fixture(): Fixture {
  return {
    crop: [['Maize', 'Ngô', 'Cây hoà thảo.', 'https://example.org/maize.jpg', 'Giữ ẩm.\nBón cân đối.', 'ACTIVE']],
    disease: [
      ['Maize', 'Gỉ sắt thường trên ngô', 'Puccinia sorghi', 'FUNGUS', 'MEDIUM', 'Ổ bột đỏ gạch.', 'Sương kéo dài.', 'Chọn giống chống chịu.', 'Theo dõi lá.', null, 0, 'DRAFT'],
    ],
    image: [['Maize_0', 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Puccinia.jpg', 'Ổ bào tử trên lá ngô.', 0]],
    mapping: [
      ['Maize', 'Maize_0', 0, 'Ngo___Common rust', 'DISEASE', 'Maize_0', 1, 'Gỉ sắt thường trên ngô'],
      ['Maize', 'Maize_1', 1, 'Ngo___Healthy', 'HEALTHY', null, null, 'Lá ngô khoẻ'],
    ],
    refs: [
      ['Crop', 'Maize', 'CORN', 'Ngô', null, null, null, null, null, 'nguồn', 'https://example.org/maize.jpg', null, 'src', 'Forest and Kim Starr', 'CC BY 3.0 us | https://cc.org', 3, 21],
      ['Disease', 'Maize_0', 'CORN-00', 'Gỉ sắt thường trên ngô', 'Bệnh nấm phổ biến trên ngô.', null, null, null, null, 'nguồn', 'x', 'c', 's', 'Donald Groth - See more at: http://x.org/1 | Wikimedia Commons', 'CC BY 3.0 | https://cc.org', null, null],
    ],
  };
}

function workbook(f: Fixture): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  addSheet(wb, 'Crop', ['code', 'name', 'description', 'image_url', 'care_guide', 'status'], f.crop);
  addSheet(wb, 'Disease', ['Cropid', 'name', 'pathogen', 'pathogen_group', 'severity', 'symptoms', 'causes', 'prevention', 'treatment', 'recheckDays', 'is_featured', 'status'], f.disease);
  addSheet(wb, 'DiseaseImage', ['Diseaseid', 'image_url', 'caption', 'sort_order'], f.image);
  addSheet(wb, 'ModelMapping', ['crop_code', 'label_code', 'class_index', 'class_code', 'label_type', 'disease_code', 'disease_data_row', 'Tên hiển thị'], f.mapping);
  addSheet(wb, 'References', ['entity', 'reference_code', 'source_code', 'Tên', 'summary', 'symptoms', 'causes', 'prevention', 'treatment', 'content_sources', 'image_url', 'caption', 'image_source', 'author_credit', 'image_license', 'Chu kỳ tưới tham khảo (ngày)', 'Chu kỳ bón phân tham khảo (ngày)'], f.refs);
  return wb;
}

function issuesOf(f: Fixture): RealDataIssue[] {
  try {
    parseRealData(workbook(f));
  } catch (err) {
    if (err instanceof RealDataError) return err.issues;
    throw err;
  }
  throw new Error('Không có lỗi');
}

describe('parseRealData', () => {
  it('đọc đúng cấu trúc data_vie.xlsx, đổi mã cây sang mã hệ thống', () => {
    const d = parseRealData(workbook(fixture()));
    expect(d.crops).toEqual([
      expect.objectContaining({
        key: 'Maize',
        code: 'CORN',
        name: 'Ngô',
        careGuide: 'Giữ ẩm.\nBón cân đối.',
        wateringIntervalDays: 3,
        fertilizingIntervalDays: 21,
        imageCredit: 'Ảnh: Forest and Kim Starr, CC BY 3.0 us',
      }),
    ]);
    expect(d.diseases).toEqual([
      expect.objectContaining({
        labelCode: 'Maize_0',
        cropKey: 'Maize',
        name: 'Gỉ sắt thường trên ngô',
        pathogenGroup: 'FUNGUS',
        summary: 'Bệnh nấm phổ biến trên ngô.',
        recheckDays: null,
        isFeatured: false,
        status: 'DRAFT',
      }),
    ]);
    expect(d.labels).toEqual([
      { classCode: 'Ngo___Common rust', cropKey: 'Maize', labelType: 'DISEASE', diseaseLabelCode: 'Maize_0' },
      { classCode: 'Ngo___Healthy', cropKey: 'Maize', labelType: 'HEALTHY', diseaseLabelCode: null },
    ]);
    expect(d.images).toEqual([
      {
        diseaseLabelCode: 'Maize_0',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Puccinia.jpg',
        caption: 'Ổ bào tử trên lá ngô. · Ảnh: Donald Groth, CC BY 3.0',
        sortOrder: 0,
        fileStem: 'Maize_0',
        // Chỉ có khi đọc kèm bản tiếng Anh (TD-41).
        captionEn: null,
      },
    ]);
  });

  it('nhận nhóm tác nhân mới OOMYCETE, NEMATODE (OQ-71)', () => {
    const f = fixture();
    f.disease[0][3] = 'OOMYCETE';
    expect(parseRealData(workbook(f)).diseases[0].pathogenGroup).toBe('OOMYCETE');
  });

  it('báo lỗi kèm sheet, dòng, cột; gom đủ mọi lỗi', () => {
    const f = fixture();
    f.disease[0][3] = 'MOLD';
    f.disease[0][4] = 'VERY_HIGH';
    const issues = issuesOf(f);
    expect(issues).toEqual([
      expect.objectContaining({ sheet: 'Disease', row: 5, column: 'pathogen_group' }),
      expect.objectContaining({ sheet: 'Disease', row: 5, column: 'severity' }),
    ]);
  });

  it('tên bệnh lệch "Tên hiển thị" của ModelMapping là lỗi (chống lệch thứ tự dòng)', () => {
    const f = fixture();
    f.mapping[0][7] = 'Bệnh khác';
    expect(issuesOf(f)).toEqual([expect.objectContaining({ sheet: 'Disease', column: 'name' })]);
  });

  it('nhãn HEALTHY gắn bệnh hoặc hai nhãn HEALTHY cùng cây là lỗi (BR-17)', () => {
    const f = fixture();
    f.mapping[1][5] = 'Maize_0';
    f.mapping.push(['Maize', 'Maize_2', 2, 'Ngo___Healthy2', 'HEALTHY', null, null, 'x']);
    const cols = issuesOf(f).map((i) => i.column);
    expect(cols).toEqual(['disease_code', 'label_type']);
  });

  it('mã cây không có dòng References thì không đổi được sang mã hệ thống', () => {
    const f = fixture();
    f.refs.shift();
    expect(issuesOf(f)).toContainEqual(expect.objectContaining({ sheet: 'Crop', column: 'code' }));
  });

  it('chú thích sau khi nối nguồn ảnh vượt 255 ký tự là lỗi', () => {
    const f = fixture();
    f.image[0][2] = 'x'.repeat(240);
    expect(issuesOf(f)).toEqual([expect.objectContaining({ sheet: 'DiseaseImage', row: 5 })]);
  });

  it('thiếu sheet thì báo, không ném lỗi khác', () => {
    const wb = workbook(fixture());
    wb.removeWorksheet(wb.getWorksheet('DiseaseImage')!.id);
    expect(() => parseRealData(wb)).toThrow(RealDataError);
  });
});

describe('ghi công ảnh', () => {
  it('cleanAuthor bỏ "See more at", link và phần sau |', () => {
    expect(
      cleanAuthor(
        'Donald Groth, Louisiana State University AgCenter, Bugwood.org - See more at: http://www.forestryimages.org/x#y | Wikimedia Commons',
      ),
    ).toBe('Donald Groth, Louisiana State University AgCenter, Bugwood.org');
    expect(cleanAuthor('  ')).toBeNull();
  });

  it('imageCredit ghép tác giả và tên giấy phép', () => {
    expect(imageCredit('IRRI Images', 'CC BY 2.0 | https://creativecommons.org')).toBe('Ảnh: IRRI Images, CC BY 2.0');
    expect(imageCredit(null, null)).toBeNull();
  });
});

describe('wikimediaThumbnailUrl', () => {
  it('đổi ảnh gốc Commons sang bản thu nhỏ, URL khác thì null', () => {
    expect(wikimediaThumbnailUrl('https://upload.wikimedia.org/wikipedia/commons/1/15/Apple_with_scab.jpg')).toBe(
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Apple_with_scab.jpg/1280px-Apple_with_scab.jpg',
    );
    expect(wikimediaThumbnailUrl('https://raw.githubusercontent.com/a/b.jpg')).toBeNull();
  });
});

describe('canPublish (catalog BR-06)', () => {
  it('cần đủ mô tả ngắn, triệu chứng, biện pháp xử lý', () => {
    expect(canPublish({ summary: 'a', symptoms: 'b', treatment: 'c' })).toBe(true);
    expect(canPublish({ summary: 'a', symptoms: null, treatment: 'c' })).toBe(false);
  });
});

// --- Bản tiếng Anh (TD-41, TC-I18N-030) -------------------------------------------

function fixtureEn(): Fixture {
  return {
    crop: [['Maize', 'Maize', 'An annual grass.', 'https://example.org/maize.jpg', 'Keep moist.', 'ACTIVE']],
    disease: [
      ['Maize', 'Common rust of maize', 'Puccinia sorghi', 'FUNGUS', 'MEDIUM', 'Brick-red pustules.', 'Long dew periods.', 'Use tolerant hybrids.', 'Monitor leaves.', null, 0, 'DRAFT'],
    ],
    image: [['Maize_0', 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Puccinia.jpg', 'Spore pustules on a maize leaf.', 0]],
    mapping: [
      ['Maize', 'Maize_0', 0, 'Ngo___Common rust', 'DISEASE', 'Maize_0', 1, 'Common rust of maize'],
      ['Maize', 'Maize_1', 1, 'Ngo___Healthy', 'HEALTHY', null, null, 'Healthy maize leaf'],
    ],
    refs: [
      ['Crop', 'Maize', 'CORN', 'Maize', null, null, null, null, null, 'source', 'https://example.org/maize.jpg', null, 'src', 'Forest and Kim Starr', 'CC BY 3.0 us | https://cc.org', 3, 21],
      ['Disease', 'Maize_0', 'CORN-00', 'Common rust of maize', 'A common fungal disease of maize.', null, null, null, null, 'source', 'x', 'c', 's', 'Donald Groth et al. | Wikimedia Commons', 'CC BY 3.0 | https://cc.org', null, null],
    ],
  };
}

/** Như `workbook` nhưng tên cột theo `data_eng.xlsx`. */
function workbookEn(f: Fixture): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  addSheet(wb, 'Crop', ['code', 'name', 'description', 'image_url', 'care_guide', 'status'], f.crop);
  addSheet(wb, 'Disease', ['Cropid', 'name', 'pathogen', 'pathogen_group', 'severity', 'symptoms', 'causes', 'prevention', 'treatment', 'recheckDays', 'is_featured', 'status'], f.disease);
  addSheet(wb, 'DiseaseImage', ['Diseaseid', 'image_url', 'caption', 'sort_order'], f.image);
  addSheet(wb, 'ModelMapping', ['crop_code', 'label_code', 'class_index', 'class_code', 'label_type', 'disease_code', 'disease_data_row', 'Display name'], f.mapping);
  addSheet(wb, 'References', ['entity', 'reference_code', 'source_code', 'Name', 'summary', 'symptoms', 'causes', 'prevention', 'treatment', 'content_sources', 'image_url', 'caption', 'image_source', 'author_credit', 'image_license', 'Reference watering interval (days)', 'Reference fertilizing interval (days)'], f.refs);
  return wb;
}

function mergeIssues(en: Fixture): RealDataIssue[] {
  try {
    mergeEnglish(
      parseRealData(workbook(fixture())),
      parseRealData(workbookEn(en), 'en'),
    );
  } catch (err) {
    if (err instanceof RealDataError) return err.issues;
    throw err;
  }
  throw new Error('Không có lỗi');
}

describe('Bản tiếng Anh (TD-41)', () => {
  it('đọc data_eng.xlsx bằng tên cột tiếng Anh; ghi công ảnh "Photo:"', () => {
    const d = parseRealData(workbookEn(fixtureEn()), 'en');
    expect(d.crops[0]).toMatchObject({
      key: 'Maize',
      code: 'CORN',
      name: 'Maize',
      wateringIntervalDays: 3,
      fertilizingIntervalDays: 21,
      imageCredit: 'Photo: Forest and Kim Starr, CC BY 3.0 us',
    });
    expect(d.diseases[0]).toMatchObject({
      labelCode: 'Maize_0',
      name: 'Common rust of maize',
      summary: 'A common fungal disease of maize.',
    });
    expect(d.images[0].caption).toBe(
      'Spore pustules on a maize leaf. · Photo: Donald Groth et al., CC BY 3.0',
    );
  });

  it('mergeEnglish gắn bản tiếng Anh vào bản tiếng Việt, giữ nguyên phần tiếng Việt', () => {
    const vi = parseRealData(workbook(fixture()));
    const merged = mergeEnglish(vi, parseRealData(workbookEn(fixtureEn()), 'en'));
    expect(merged.crops[0]).toMatchObject({
      name: 'Ngô',
      en: {
        name: 'Maize',
        description: 'An annual grass.',
        careGuide: 'Keep moist.',
        imageCredit: 'Photo: Forest and Kim Starr, CC BY 3.0 us',
      },
    });
    expect(merged.diseases[0]).toMatchObject({
      name: 'Gỉ sắt thường trên ngô',
      en: {
        name: 'Common rust of maize',
        pathogen: 'Puccinia sorghi',
        summary: 'A common fungal disease of maize.',
        symptoms: 'Brick-red pustules.',
        treatment: 'Monitor leaves.',
      },
    });
    expect(merged.images[0].caption).toContain('Ổ bào tử trên lá ngô.');
    expect(merged.images[0].captionEn).toBe(
      'Spore pustules on a maize leaf. · Photo: Donald Groth et al., CC BY 3.0',
    );
    expect(merged.labels).toEqual(vi.labels);
  });

  it('bản tiếng Việt khi không có file tiếng Anh: en = null, captionEn = null', () => {
    const vi = parseRealData(workbook(fixture()));
    expect(vi.crops[0].en).toBeNull();
    expect(vi.diseases[0].en).toBeNull();
    expect(vi.images[0].captionEn).toBeNull();
  });

  it('cột không dịch lệch nhau thì báo lỗi kèm tên file, không gộp', () => {
    const en = fixtureEn();
    en.disease[0][4] = 'HIGH';
    en.image[0][1] = 'https://example.org/khac.jpg';
    const issues = mergeIssues(en);
    expect(issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sheet: 'data_eng.xlsx · Disease',
          message: expect.stringContaining('severity'),
        }),
        expect.objectContaining({
          sheet: 'data_eng.xlsx · DiseaseImage',
          message: expect.stringContaining('image_url'),
        }),
      ]),
    );
  });

  it('thiếu hoặc thừa mã so với bản tiếng Việt thì báo lỗi', () => {
    const en = fixtureEn();
    en.mapping[1][3] = 'Ngo___Khac';
    const issues = mergeIssues(en);
    expect(issues.map((i) => i.message)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Thiếu class_code "Ngo___Healthy"'),
        expect.stringContaining('Thừa class_code "Ngo___Khac"'),
      ]),
    );
  });
});
