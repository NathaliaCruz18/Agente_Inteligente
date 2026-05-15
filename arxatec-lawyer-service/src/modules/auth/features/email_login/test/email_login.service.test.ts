import bcrypt from 'bcrypt';

import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { generateToken } from '../../../../../infrastructure';
import { USER_STATUS } from '../../../../../types';
import type { User } from '../../../../../types';
import { getUserByEmail } from '../../../shared';
import { emailLoginService } from '../presentation/email_login.service';

jest.mock('bcrypt', () => ({
  __esModule: true,
  default: {
    compare: jest.fn(),
  },
}));

jest.mock('../../../shared', () => ({
  getUserByEmail: jest.fn(),
}));

jest.mock('../../../../../infrastructure', () => ({
  generateToken: jest.fn(),
}));

const mockedGetUserByEmail = jest.mocked(getUserByEmail);
const mockedGenerateToken = jest.mocked(generateToken);

const mockedBcryptCompare = bcrypt.compare as unknown as jest.MockedFunction<
  (data: string, encrypted: string) => Promise<boolean>
>;

const CREATION_TIMESTAMP = new Date('2026-01-01T00:00:00.000Z');

function buildUserMock(overrides: Partial<User> = {}): User {
  return {
    id: 'user-1',
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    password: 'hashed-password',
    status: USER_STATUS.ACTIVE,
    creation_timestamp: CREATION_TIMESTAMP,
    profile_image: 'https://example.com/avatar.png',
    onboarding_completed: true,
    ...overrides,
  };
}

describe('emailLoginService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lanza 404 cuando el usuario no existe', async () => {
    mockedGetUserByEmail.mockResolvedValue(null);

    await expect(
      emailLoginService({
        email: 'ada@example.com',
        password: 'password-123',
      }),
    ).rejects.toMatchObject({
      message: AUTH_MESSAGES.USER_NOT_FOUND_ERROR,
      statusCode: HttpStatusCodes.NOT_FOUND.code,
    });

    expect(mockedGetUserByEmail).toHaveBeenCalledTimes(1);
    expect(mockedGetUserByEmail).toHaveBeenCalledWith('ada@example.com');
    expect(mockedBcryptCompare).not.toHaveBeenCalled();
    expect(mockedGenerateToken).not.toHaveBeenCalled();
  });

  it('lanza 401 cuando la contraseña es inválida', async () => {
    const user = buildUserMock();

    mockedGetUserByEmail.mockResolvedValue(user);
    mockedBcryptCompare.mockResolvedValue(false);

    await expect(
      emailLoginService({
        email: 'ada@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toMatchObject({
      message: AUTH_MESSAGES.INVALID_CREDENTIALS_ERROR,
      statusCode: HttpStatusCodes.UNAUTHORIZED.code,
    });

    expect(mockedGetUserByEmail).toHaveBeenCalledTimes(1);
    expect(mockedBcryptCompare).toHaveBeenCalledTimes(1);
    expect(mockedBcryptCompare).toHaveBeenCalledWith('wrong-password', 'hashed-password');
    expect(mockedGenerateToken).not.toHaveBeenCalled();
  });

  it('lanza 401 cuando el usuario no está activo', async () => {
    const user = buildUserMock({
      status: USER_STATUS.PENDING,
    });

    mockedGetUserByEmail.mockResolvedValue(user);
    mockedBcryptCompare.mockResolvedValue(true);

    await expect(
      emailLoginService({
        email: 'ada@example.com',
        password: 'password-123',
      }),
    ).rejects.toMatchObject({
      message: AUTH_MESSAGES.USER_NOT_VERIFIED_ERROR,
      statusCode: HttpStatusCodes.UNAUTHORIZED.code,
    });

    expect(mockedGetUserByEmail).toHaveBeenCalledTimes(1);
    expect(mockedBcryptCompare).toHaveBeenCalledTimes(1);
    expect(mockedGenerateToken).not.toHaveBeenCalled();
  });

  it('retorna usuario y token cuando el login es exitoso', async () => {
    const user = buildUserMock();

    mockedGetUserByEmail.mockResolvedValue(user);
    mockedBcryptCompare.mockResolvedValue(true);
    mockedGenerateToken.mockReturnValue('jwt-token');

    const result = await emailLoginService({
      email: 'ada@example.com',
      password: 'password-123',
    });

    expect(mockedGetUserByEmail).toHaveBeenCalledTimes(1);
    expect(mockedGetUserByEmail).toHaveBeenCalledWith('ada@example.com');

    expect(mockedBcryptCompare).toHaveBeenCalledTimes(1);
    expect(mockedBcryptCompare).toHaveBeenCalledWith('password-123', user.password);

    expect(mockedGenerateToken).toHaveBeenCalledTimes(1);
    expect(mockedGenerateToken).toHaveBeenCalledWith({
      id: user.id,
      email: user.email,
    });

    expect(result).toEqual({
      user: {
        id: user.id,
        name: 'Ada Lovelace',
        email: user.email,
        onboarding_completed: true,
        creation_timestamp: user.creation_timestamp,
        profile_image: user.profile_image,
      },
      token: 'jwt-token',
    });
  });

  it('retorna onboarding_completed false cuando el usuario todavía no completó onboarding', async () => {
    const user = buildUserMock({
      onboarding_completed: false,
    });

    mockedGetUserByEmail.mockResolvedValue(user);
    mockedBcryptCompare.mockResolvedValue(true);
    mockedGenerateToken.mockReturnValue('jwt-token');

    const result = await emailLoginService({
      email: 'ada@example.com',
      password: 'password-123',
    });

    expect(result.user.onboarding_completed).toBe(false);
  });
});