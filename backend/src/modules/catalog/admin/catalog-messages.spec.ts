import { pgError } from './catalog-messages.js';

describe('pgError (đọc mã lỗi PostgreSQL)', () => {
  it('lấy mã và tên ràng buộc từ lỗi của TypeORM hoặc của pg', () => {
    const pg = { code: '23505', constraint: 'uq_crops_code' };
    expect(pgError({ driverError: pg })).toEqual(pg);
    expect(pgError(pg)).toEqual(pg);
  });

  it.each([[null], [undefined], ['lỗi'], [{ driverError: 'lỗi' }]])(
    '%j không phải lỗi CSDL: null',
    (error) => {
      expect(pgError(error)).toBeNull();
    },
  );

  it('mã, ràng buộc không phải chuỗi thì bỏ qua', () => {
    expect(pgError({ code: 1, constraint: 2 })).toEqual({
      code: undefined,
      constraint: undefined,
    });
  });
});
