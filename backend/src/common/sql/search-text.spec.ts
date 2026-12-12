import { NO_NUL_REGEX, toSearchText } from './search-text.js';

describe('search-text (NFC + chặn NUL)', () => {
  it('chuẩn hoá NFD sang NFC và cắt khoảng trắng hai đầu', () => {
    const nfd = `  ${'mốc sương'.normalize('NFD')}  `;
    expect(toSearchText({ value: nfd })).toBe('mốc sương');
  });

  it('giữ nguyên giá trị không phải chuỗi để @IsString xử lý', () => {
    expect(toSearchText({ value: 123 })).toBe(123);
    expect(toSearchText({ value: ['a'] })).toEqual(['a']);
    expect(toSearchText({ value: undefined })).toBeUndefined();
  });

  it('NO_NUL_REGEX chặn ký tự NUL và nhận chuỗi bình thường', () => {
    expect(NO_NUL_REGEX.test('mốc sương')).toBe(true);
    expect(NO_NUL_REGEX.test('')).toBe(true);
    expect(NO_NUL_REGEX.test('\u0000')).toBe(false);
    expect(NO_NUL_REGEX.test('a\u0000b')).toBe(false);
  });
});
