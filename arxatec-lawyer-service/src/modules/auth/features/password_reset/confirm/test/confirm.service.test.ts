import bcrypt from 'bcrypt';

import { confirmService } from '../presentation/confirm.service';
import { updatePassword } from '../data/confirm.repository';
import { removeTemporaryCode } from '../../verify_code/data/verify_code.repository';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('bcrypt', () => ({
  __esModule: true,
  default: {
    hash: jest.fn(),
  },
}));

jest.mock('../data/confirm.repository', () => ({
  updatePassword: jest.fn(),
}));

jest.mock('../../verify_code/data/verify_code.repository', () => ({
  removeTemporaryCode: jest.fn(),
}));

const mockedHash = bcrypt.hash as unknown as jest.MockedFunction<
  (data: string, salt: number) => Promise<string>
>;

const mockedUpdatePassword = updatePassword as jest.MockedFunction<typeof updatePassword>;

const mockedRemoveTemporaryCode = removeTemporaryCode as jest.MockedFunction<
  typeof removeTemporaryCode
>;

describe('confirmService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('resetea contraseña correctamente y elimina el código temporal', async () => {
    mockedHash.mockResolvedValue('hashed-password');
    mockedUpdatePassword.mockResolvedValue(true);
    mockedRemoveTemporaryCode.mockResolvedValue();

    const result = await confirmService({
      email: 'ADA@EXAMPLE.COM',
      password: 'password-123',
      confirm_password: 'password-123',
    });

    expect(mockedHash).toHaveBeenCalledTimes(1);
    expect(mockedHash).toHaveBeenCalledWith('password-123', 10);

    expect(mockedUpdatePassword).toHaveBeenCalledTimes(1);
    expect(mockedUpdatePassword).toHaveBeenCalledWith(
      'ada@example.com',
      'hashed-password',
    );

    expect(mockedRemoveTemporaryCode).toHaveBeenCalledTimes(1);
    expect(mockedRemoveTemporaryCode).toHaveBeenCalledWith('ada@example.com');

    expect(result).toEqual({
      message: AUTH_MESSAGES.PASSWORD_RESET_SUCCESSFULLY,
    });
  });

  it('normaliza el email antes de actualizar contraseña y eliminar código temporal', async () => {
    mockedHash.mockResolvedValue('hashed-password');
    mockedUpdatePassword.mockResolvedValue(true);
    mockedRemoveTemporaryCode.mockResolvedValue();

    await confirmService({
      email: '  ADA@EXAMPLE.COM  ',
      password: 'password-123',
      confirm_password: 'password-123',
    });

    expect(mockedUpdatePassword).toHaveBeenCalledWith(
      'ada@example.com',
      'hashed-password',
    );

    expect(mockedRemoveTemporaryCode).toHaveBeenCalledWith('ada@example.com');
  });

  it('lanza 404 cuando el usuario no existe y no elimina el código temporal', async () => {
    mockedHash.mockResolvedValue('hashed-password');
    mockedUpdatePassword.mockResolvedValue(false);

    await expect(
      confirmService({
        email: 'ADA@EXAMPLE.COM',
        password: 'password-123',
        confirm_password: 'password-123',
      }),
    ).rejects.toMatchObject({
      message: AUTH_MESSAGES.USER_NOT_FOUND_ERROR,
      statusCode: HttpStatusCodes.NOT_FOUND.code,
    });

    expect(mockedHash).toHaveBeenCalledTimes(1);
    expect(mockedHash).toHaveBeenCalledWith('password-123', 10);

    expect(mockedUpdatePassword).toHaveBeenCalledTimes(1);
    expect(mockedUpdatePassword).toHaveBeenCalledWith(
      'ada@example.com',
      'hashed-password',
    );

    expect(mockedRemoveTemporaryCode).not.toHaveBeenCalled();
  });

  it('propaga error si bcrypt.hash falla antes de actualizar contraseña', async () => {
    mockedHash.mockRejectedValue(new Error('hash failed'));

    await expect(
      confirmService({
        email: 'ada@example.com',
        password: 'password-123',
        confirm_password: 'password-123',
      }),
    ).rejects.toThrow('hash failed');

    expect(mockedUpdatePassword).not.toHaveBeenCalled();
    expect(mockedRemoveTemporaryCode).not.toHaveBeenCalled();
  });

  it('propaga error si updatePassword falla y no elimina el código temporal', async () => {
    mockedHash.mockResolvedValue('hashed-password');
    mockedUpdatePassword.mockRejectedValue(new Error('update failed'));

    await expect(
      confirmService({
        email: 'ada@example.com',
        password: 'password-123',
        confirm_password: 'password-123',
      }),
    ).rejects.toThrow('update failed');

    expect(mockedHash).toHaveBeenCalledWith('password-123', 10);
    expect(mockedUpdatePassword).toHaveBeenCalledWith(
      'ada@example.com',
      'hashed-password',
    );
    expect(mockedRemoveTemporaryCode).not.toHaveBeenCalled();
  });

  it('propaga error si removeTemporaryCode falla después de actualizar contraseña', async () => {
    mockedHash.mockResolvedValue('hashed-password');
    mockedUpdatePassword.mockResolvedValue(true);
    mockedRemoveTemporaryCode.mockRejectedValue(new Error('remove code failed'));

    await expect(
      confirmService({
        email: 'ada@example.com',
        password: 'password-123',
        confirm_password: 'password-123',
      }),
    ).rejects.toThrow('remove code failed');

    expect(mockedUpdatePassword).toHaveBeenCalledWith(
      'ada@example.com',
      'hashed-password',
    );
    expect(mockedRemoveTemporaryCode).toHaveBeenCalledWith('ada@example.com');
  });
});