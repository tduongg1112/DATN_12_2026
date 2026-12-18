import type { Repository } from 'typeorm';
import { AppException } from '../../common/exceptions/app.exception.js';
import type { StorageService } from '../../common/storage/storage.service.js';
import type { User } from './entities/user.entity.js';
import { UsersService } from './users.service.js';

const user = (extra: Partial<User> = {}): User =>
  ({
    id: 7,
    fullName: 'Nguyễn Văn An',
    email: 'an@example.com',
    passwordHash: null,
    googleId: null,
    avatarUrl: null,
    role: 'USER',
    locale: 'vi',
    ...extra,
  }) as User;

function setup(found: User | null) {
  const findOne = vi.fn().mockResolvedValue(found);
  const users = {
    findOneBy: vi.fn().mockResolvedValue(found),
    update: vi.fn().mockResolvedValue(undefined),
    manager: { getRepository: () => ({ findOne }) },
  };
  const storage = {
    saveImage: vi.fn().mockResolvedValue({ key: 'avatars/moi.jpg' }),
    delete: vi.fn().mockResolvedValue(undefined),
    deleteStored: vi.fn().mockResolvedValue(undefined),
    resolveUrl: vi.fn((key: string | null) => Promise.resolve(key)),
  };
  const service = new UsersService(
    users as unknown as Repository<User>,
    storage as unknown as StorageService,
  );
  return { service, users, storage, findOne };
}

describe('UsersService', () => {
  const avatar = Buffer.from('anh');

  it('lưu hồ sơ lỗi: xoá ảnh vừa tải lên, giữ ảnh cũ', async () => {
    const { service, users, storage } = setup(user({ avatarUrl: 'cu.jpg' }));
    users.update.mockRejectedValue(new Error('mất kết nối'));
    await expect(service.updateProfile(7, {}, avatar)).rejects.toThrow(
      'mất kết nối',
    );
    expect(storage.delete).toHaveBeenCalledWith('avatars/moi.jpg');
    expect(storage.deleteStored).not.toHaveBeenCalled();
  });

  it('lưu hồ sơ lỗi khi không gửi ảnh: không xoá ảnh nào', async () => {
    const { service, users, storage } = setup(user({ avatarUrl: 'cu.jpg' }));
    users.update.mockRejectedValue(new Error('mất kết nối'));
    await expect(
      service.updateProfile(7, { fullName: 'Tên mới' }),
    ).rejects.toThrow('mất kết nối');
    expect(storage.delete).not.toHaveBeenCalled();
    expect(storage.deleteStored).not.toHaveBeenCalled();
  });

  it('không xoá được ảnh cũ: hồ sơ vẫn được cập nhật', async () => {
    const { service, storage } = setup(user({ avatarUrl: 'cu.jpg' }));
    storage.deleteStored.mockRejectedValue(new Error('kho ảnh lỗi'));
    await expect(service.updateProfile(7, {}, avatar)).resolves.toMatchObject({
      avatarUrl: 'avatars/moi.jpg',
    });
  });

  it('tài khoản đã bị xoá mà token còn hạn: 401', async () => {
    const { service } = setup(null);
    const error = await service
      .updateProfile(7, { fullName: 'An' })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppException);
    expect((error as AppException).getStatus()).toBe(401);
  });

  it('getLocale: trả ngôn ngữ của tài khoản; không còn tài khoản thì tiếng Việt', async () => {
    await expect(
      setup(user({ locale: 'en' })).service.getLocale(7),
    ).resolves.toBe('en');
    await expect(setup(null).service.getLocale(7)).resolves.toBe('vi');
  });

  it('getLocale trong giao dịch: đọc bằng manager được truyền vào, không mượn kết nối khác', async () => {
    const { service, findOne } = setup(user());
    const inTx = vi.fn().mockResolvedValue(user({ locale: 'en' }));
    const manager = { getRepository: () => ({ findOne: inTx }) };
    await expect(service.getLocale(7, manager as never)).resolves.toBe('en');
    expect(inTx).toHaveBeenCalledTimes(1);
    expect(findOne).not.toHaveBeenCalled();
  });
});
