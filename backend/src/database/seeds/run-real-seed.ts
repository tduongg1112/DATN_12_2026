import 'reflect-metadata';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { IsInt, IsNotEmpty, IsString, IsUrl, Min } from 'class-validator';
import { DataSource } from 'typeorm';
import { localStorageRoot } from '../../common/storage/storage.module.js';
import { LocalDiskStorage } from '../../common/storage/local-disk.storage.js';
import {
  DatabaseEnvironment,
  validateWith,
} from '../../config/env.validation.js';
import { buildDataSourceOptions } from '../typeorm-options.js';
import {
  formatIssue,
  readRealDataFile,
  RealDataError,
} from './real/real-data.js';
import { runRealSeed } from './real/real-seed.js';

class RealSeedEnvironment extends DatabaseEnvironment {
  @IsString()
  @IsNotEmpty()
  STORAGE_LOCAL_DIR: string = 'uploads';

  @IsUrl({ require_tld: false })
  STORAGE_PUBLIC_BASE_URL: string = 'http://localhost:4000/uploads';

  @IsInt()
  @Min(1)
  STORAGE_MAX_BYTES: number = 10 * 1024 * 1024;

  @IsString()
  @IsNotEmpty()
  REAL_DATA_FILE: string = '../data/data_vie.xlsx';

  /** Bản tiếng Anh (TD-41). Không có file thì chỉ nạp bản tiếng Việt. */
  @IsString()
  @IsNotEmpty()
  REAL_DATA_FILE_EN: string = '../data/data_eng.xlsx';

  @IsString()
  @IsNotEmpty()
  REAL_DATA_IMAGES_DIR: string = '../data/images';
}

/**
 * `npm run seed:real [-- --publish]`: nạp dữ liệu thật của nhóm (TD-37) từ REAL_DATA_FILE và ảnh
 * trong REAL_DATA_IMAGES_DIR (tải trước bằng `npm run data:images`). Chạy sau `npm run seed`.
 * Có REAL_DATA_FILE_EN (mặc định `../data/data_eng.xlsx`) thì nạp thêm bản tiếng Anh (TD-41).
 * `--publish`: công khai mọi bệnh đủ điều kiện dù file ghi DRAFT (Dương chốt 26/11).
 */
async function main() {
  const publish = process.argv.includes('--publish');
  const env = validateWith(RealSeedEnvironment, process.env);
  const dataFile = path.resolve(env.REAL_DATA_FILE);
  const imagesDir = path.resolve(env.REAL_DATA_IMAGES_DIR);
  const englishFile = path.resolve(env.REAL_DATA_FILE_EN);
  const hasEnglish = existsSync(englishFile);
  console.log(`[seed:real] Đọc ${dataFile}`);
  console.log(
    hasEnglish
      ? `[seed:real] Đọc bản tiếng Anh ${englishFile}`
      : `[seed:real] Không có ${englishFile}: bỏ qua bản tiếng Anh`,
  );
  const data = await readRealDataFile(
    dataFile,
    hasEnglish ? englishFile : null,
  );
  console.log(
    `[seed:real] File hợp lệ: ${data.crops.length} loại cây, ${data.diseases.length} bệnh, ${data.labels.length} nhãn, ${data.images.length} ảnh bệnh${hasEnglish ? ', có bản tiếng Anh' : ''}`,
  );

  const storage = new LocalDiskStorage({
    rootDir: localStorageRoot(env.STORAGE_LOCAL_DIR),
    publicBaseUrl: env.STORAGE_PUBLIC_BASE_URL,
    maxBytes: env.STORAGE_MAX_BYTES,
  });
  const savedKeys: string[] = [];
  const dataSource = new DataSource(buildDataSourceOptions(env));
  await dataSource.initialize();
  try {
    const r = await dataSource.transaction((manager) =>
      runRealSeed(manager, data, {
        publish,
        imagesDir,
        maxBytes: env.STORAGE_MAX_BYTES,
        storage,
        savedKeys,
      }),
    );
    console.log(
      `[seed:real] Loại cây: mới ${r.cropsCreated}, cập nhật ${r.cropsUpdated}. Bệnh: mới ${r.diseasesCreated}, cập nhật ${r.diseasesUpdated}, công khai ${r.diseasesPublished}. Nhãn: mới ${r.labelsCreated}, cập nhật ${r.labelsUpdated}, ngừng dùng ${r.labelsDeactivated}. Ảnh đã lưu: ${r.imagesSaved}. Chú thích tiếng Anh ghi thêm cho ảnh đã có: ${r.captionsTranslated}`,
    );
    for (const w of r.warnings) console.warn(`[seed:real] Cảnh báo: ${w}`);
  } catch (err) {
    await Promise.all(savedKeys.map((k) => storage.delete(k)));
    throw err;
  } finally {
    await dataSource.destroy();
  }
}

main().catch((err: unknown) => {
  if (err instanceof RealDataError) {
    console.error(
      '[seed:real] File dữ liệu thật có lỗi, chưa ghi gì vào CSDL:',
    );
    for (const i of err.issues) console.error(formatIssue(i));
  } else {
    console.error('[seed:real] Lỗi:', err instanceof Error ? err.message : err);
  }
  process.exitCode = 1;
});
