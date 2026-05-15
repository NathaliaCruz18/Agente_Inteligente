import prisma from '../../../../config/prisma_client';
import { getUserByEmail } from '../data/shared.repository';
import type { UserStatus } from '../../../../types';

jest.mock('../../../../config/prisma_client', () => ({
  __esModule: true,
  default: {
    users: {
      findUnique: jest.fn(),
    },
  },
}));

type FindUniqueArgs = {
  where: { email: string };
  select: {
    id: boolean;
    first_name: boolean;
    last_name: boolean;
    email: boolean;
    password: boolean;
    status: boolean;
    creation_timestamp: boolean;
    profile_image: boolean;
    onboarding_completed: boolean;
  };
};

type UserRow = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  status: UserStatus;
  creation_timestamp: Date;
  profile_image: string | null;
  onboarding_completed: boolean;
};

const mockedFindUnique = prisma.users.findUnique as unknown as jest.MockedFunction<
  (args: FindUniqueArgs) => Promise<UserRow | null>
>;

describe('getUserByEmail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('normaliza el email y consulta con el select esperado', async () => {
    mockedFindUnique.mockResolvedValue({
      id: 'user-1',
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.com',
      password: 'hashed-password',
      status: 'active',
      creation_timestamp: new Date('2026-01-01T00:00:00.000Z'),
      profile_image: 'https://example.com/avatar.png',
      onboarding_completed: true,
    });

    await getUserByEmail('  ADA@EXAMPLE.COM  ');

    expect(mockedFindUnique).toHaveBeenCalledWith({
      where: { email: 'ada@example.com' },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        email: true,
        password: true,
        status: true,
        creation_timestamp: true,
        profile_image: true,
        onboarding_completed: true,
      },
    });
  });

  it('retorna null cuando no existe el usuario', async () => {
    mockedFindUnique.mockResolvedValue(null);

    const result = await getUserByEmail('missing@example.com');

    expect(result).toBeNull();
  });

  it('mapea correctamente el resultado de base de datos a tipo User', async () => {
    const creationTimestamp = new Date('2026-01-01T00:00:00.000Z');

    mockedFindUnique.mockResolvedValue({
      id: 'user-1',
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.com',
      password: 'hashed-password',
      status: 'active',
      creation_timestamp: creationTimestamp,
      profile_image: 'https://example.com/avatar.png',
      onboarding_completed: true,
    });

    const result = await getUserByEmail('ada@example.com');

    expect(result).toEqual({
      id: 'user-1',
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.com',
      password: 'hashed-password',
      status: 'active',
      creation_timestamp: creationTimestamp,
      profile_image: 'https://example.com/avatar.png',
      onboarding_completed: true,
    });
  });

  it('mapea profile_image null como undefined porque User expone ese campo como opcional', async () => {
    const creationTimestamp = new Date('2026-01-01T00:00:00.000Z');

    mockedFindUnique.mockResolvedValue({
      id: 'user-1',
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.com',
      password: 'hashed-password',
      status: 'active',
      creation_timestamp: creationTimestamp,
      profile_image: null,
      onboarding_completed: false,
    });

    const result = await getUserByEmail('ada@example.com');

    expect(result).toEqual({
      id: 'user-1',
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.com',
      password: 'hashed-password',
      status: 'active',
      creation_timestamp: creationTimestamp,
      profile_image: undefined,
      onboarding_completed: false,
    });
  });
});