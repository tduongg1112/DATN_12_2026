import { localizedColumn, pickLocalized, resolveLocale } from './locale.js';

describe('resolveLocale (docs/i18n/api_i18n.md mục 1)', () => {
  it.each([
    ['en', 'en'],
    ['EN', 'en'],
    ['en-US', 'en'],
    ['en-GB,en;q=0.9', 'en'],
    [undefined, 'vi'],
    ['', 'vi'],
    ['*', 'vi'],
    ['vi', 'vi'],
    ['vi-VN', 'vi'],
    ['fr', 'vi'],
    ['fr,en;q=0.8', 'vi'],
    ['english', 'vi'],
  ])('%s → %s', (header, expected) => {
    expect(resolveLocale(header)).toBe(expected);
  });

  it('nhận mảng giá trị header, lấy phần tử đầu', () => {
    expect(resolveLocale(['en', 'vi'])).toBe('en');
  });
});

describe('pickLocalized (specs_i18n BR-07)', () => {
  it('en có bản tiếng Anh thì lấy bản tiếng Anh', () => {
    expect(pickLocalized('Lúa', 'Rice', 'en')).toBe('Rice');
  });

  it('en mà bản tiếng Anh trống thì rơi về tiếng Việt', () => {
    expect(pickLocalized('Lúa', null, 'en')).toBe('Lúa');
    expect(pickLocalized('Lúa', '', 'en')).toBe('Lúa');
  });

  it('vi luôn lấy bản tiếng Việt', () => {
    expect(pickLocalized('Lúa', 'Rice', 'vi')).toBe('Lúa');
  });
});

describe('localizedColumn (TD-40)', () => {
  it('vi: cột gốc; en: COALESCE cột _en với cột gốc', () => {
    expect(localizedColumn('d', 'name', 'vi')).toBe('d.name');
    expect(localizedColumn('d', 'name', 'en')).toBe(
      'COALESCE(d.name_en, d.name)',
    );
  });

  it('từ chối tên không phải định danh SQL', () => {
    expect(() => localizedColumn('d', 'name; DROP TABLE x', 'en')).toThrow();
    expect(() => localizedColumn('d.x', 'name', 'vi')).toThrow();
  });
});
