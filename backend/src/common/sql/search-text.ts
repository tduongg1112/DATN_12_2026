/**
 * Chuẩn hoá ô tìm kiếm (`q`) dùng chung cho `disease_library`, `history`, `catalog`:
 * - `normalize('NFC')` để từ khoá dạng tổ hợp (NFD) khớp dữ liệu dựng sẵn (NFC);
 * - `trim()` bỏ khoảng trắng đầu/cuối;
 * - từ chối byte NUL (`\u0000`) qua `NO_NUL_REGEX` để PostgreSQL không báo 500 (SQLSTATE 22021).
 */
// eslint-disable-next-line no-control-regex
export const NO_NUL_REGEX = /^[^\u0000]*$/;

export const toSearchText = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.normalize('NFC').trim() : value;
