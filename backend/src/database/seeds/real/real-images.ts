import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import {
  detectImageType,
  type ImageContentType,
} from '../../../common/storage/image-validation.js';

/*
 * Ảnh của dữ liệu thật được tải trước về `data/images/` (`npm run data:images`) rồi seed mới đọc
 * từ đĩa (Dương chốt 26/11: tải về, lưu qua StorageService, không hotlink). Tên file:
 * `crops/<mã cây trong file>.<jpg|png>`, `diseases/<mã nhãn>[-n].<jpg|png>`.
 */

export const IMAGE_SUBDIRS = { crops: 'crops', diseases: 'diseases' } as const;
export type ImageSubdir = keyof typeof IMAGE_SUBDIRS;

export function extensionFor(type: ImageContentType): 'jpg' | 'png' {
  return type === 'image/png' ? 'png' : 'jpg';
}

/** Tìm file `<stem>.jpg|jpeg|png` trong thư mục con; không có thì null. */
export async function findLocalImage(
  imagesDir: string,
  subdir: ImageSubdir,
  stem: string,
): Promise<string | null> {
  const dir = path.join(imagesDir, IMAGE_SUBDIRS[subdir]);
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return null;
  }
  const hit = names.find((n) => {
    const ext = path.extname(n).toLowerCase();
    return (
      path.basename(n, path.extname(n)) === stem &&
      ['.jpg', '.jpeg', '.png'].includes(ext)
    );
  });
  return hit ? path.join(dir, hit) : null;
}

export type LoadedImage =
  | { ok: true; buffer: Buffer; file: string }
  | { ok: false; reason: string };

/** Đọc ảnh đã tải; kiểm tra JPG/PNG và dung lượng như StorageService. */
export async function loadLocalImage(
  imagesDir: string,
  subdir: ImageSubdir,
  stem: string,
  maxBytes: number,
): Promise<LoadedImage> {
  const file = await findLocalImage(imagesDir, subdir, stem);
  if (!file)
    return {
      ok: false,
      reason: `chưa có file ${IMAGE_SUBDIRS[subdir]}/${stem}.jpg|png (chạy "npm run data:images")`,
    };
  const buffer = await readFile(file);
  if (!detectImageType(buffer))
    return { ok: false, reason: `${path.basename(file)} không phải JPG/PNG` };
  if (buffer.length > maxBytes)
    return {
      ok: false,
      reason: `${path.basename(file)} nặng ${(buffer.length / 1048576).toFixed(1)} MB, vượt giới hạn`,
    };
  return { ok: true, buffer, file };
}

/**
 * Ảnh trên Wikimedia Commons thường là bản gốc rất lớn (vài MB tới hơn 10 MB). Xin bản thu nhỏ
 * rộng `width` px theo quy ước URL thumbnail của Commons; URL khác giữ nguyên.
 */
export function wikimediaThumbnailUrl(url: string, width = 1280): string | null {
  const m = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f])\/([0-9a-f]{2})\/([^/?#]+)$/i.exec(
    url,
  );
  if (!m) return null;
  const [, a, ab, name] = m;
  const thumbName = /\.svg$/i.test(name) ? `${name}.png` : name;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${ab}/${name}/${width}px-${thumbName}`;
}
