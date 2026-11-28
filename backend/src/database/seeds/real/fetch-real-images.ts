import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { detectImageType } from '../../../common/storage/image-validation.js';
import { formatIssue, readRealDataFile, RealDataError } from './real-data.js';
import {
  extensionFor,
  findLocalImage,
  IMAGE_SUBDIRS,
  wikimediaThumbnailUrl,
  type ImageSubdir,
} from './real-images.js';

/**
 * `npm run data:images`: tải ảnh loại cây và ảnh bệnh trong file dữ liệu thật về `data/images/`
 * để `seed:real` nạp vào kho ảnh. File đã có thì bỏ qua, nên chạy lại để tải nốt ảnh lỗi.
 * Chỉ đọc REAL_DATA_FILE, REAL_DATA_IMAGES_DIR; không cần CSDL.
 */

const USER_AGENT = 'plant-health-thesis-seed/1.0 (educational project)';
const DELAY_MS = 1500;
const MAX_RETRIES = 4;

async function download(url: string): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      redirect: 'follow',
      signal: AbortSignal.timeout(60_000),
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if ((res.status === 429 || res.status >= 500) && attempt <= MAX_RETRIES) {
      const retryAfter = Number(res.headers.get('retry-after'));
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter * 1000
        : 5000 * attempt;
      console.log(`    HTTP ${res.status}, thử lại sau ${Math.round(waitMs / 1000)} giây`);
      await sleep(waitMs);
      continue;
    }
    throw new Error(`HTTP ${res.status}`);
  }
}

async function main() {
  const dataFile = path.resolve(process.env.REAL_DATA_FILE ?? '../data/data_vie.xlsx');
  const imagesDir = path.resolve(process.env.REAL_DATA_IMAGES_DIR ?? '../data/images');
  const data = await readRealDataFile(dataFile);

  const jobs: { subdir: ImageSubdir; stem: string; url: string }[] = [
    ...data.crops
      .filter((c) => c.imageUrl)
      .map((c) => ({ subdir: 'crops' as const, stem: c.key, url: c.imageUrl as string })),
    ...data.images.map((i) => ({ subdir: 'diseases' as const, stem: i.fileStem, url: i.imageUrl })),
  ];

  let saved = 0;
  let skipped = 0;
  const failed: string[] = [];
  for (const job of jobs) {
    const label = `${IMAGE_SUBDIRS[job.subdir]}/${job.stem}`;
    if (await findLocalImage(imagesDir, job.subdir, job.stem)) {
      skipped++;
      continue;
    }
    console.log(`[data:images] ${label} ← ${job.url}`);
    const candidates = [wikimediaThumbnailUrl(job.url), job.url].filter(
      (u): u is string => !!u,
    );
    let buffer: Buffer | null = null;
    let lastError = '';
    for (const url of candidates) {
      try {
        buffer = await download(url);
        break;
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
      } finally {
        await sleep(DELAY_MS);
      }
    }
    const type = buffer ? detectImageType(buffer) : null;
    if (!buffer || !type) {
      failed.push(`${label}: ${buffer ? 'không phải ảnh JPG/PNG' : lastError} (${job.url})`);
      continue;
    }
    const dir = path.join(imagesDir, IMAGE_SUBDIRS[job.subdir]);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${job.stem}.${extensionFor(type)}`), buffer);
    saved++;
  }

  console.log(
    `[data:images] tải mới ${saved}, đã có sẵn ${skipped}, lỗi ${failed.length} / ${jobs.length} ảnh`,
  );
  if (failed.length) {
    console.log('Ảnh lỗi (thay link trong file Excel hoặc tự đặt file đúng tên vào thư mục):');
    for (const f of failed) console.log(`  - ${f}`);
    process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  if (err instanceof RealDataError) {
    console.error('[data:images] File dữ liệu thật có lỗi:');
    for (const i of err.issues) console.error(formatIssue(i));
  } else {
    console.error('[data:images] Lỗi:', err instanceof Error ? err.message : err);
  }
  process.exitCode = 1;
});
