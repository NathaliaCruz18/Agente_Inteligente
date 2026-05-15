import prisma from '../../../../../../config/prisma_client';
import { USER_STATUS, type UserStatus } from '../../../../../../types';
import { getUserById } from '../data/me.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        users: {
            findUnique: jest.fn(),
        },
    },
}));

type FindUniqueArgs = {
    where: { id: string };
    select: {
        id: boolean;
        first_name: boolean;
        last_name: boolean;
        email: boolean;
        phone: boolean;
        status: boolean;
        creation_timestamp: boolean;
        profile_image: boolean;
        onboarding_completed: boolean;
        user_details: {
            select: {
                birth_date: boolean;
                gender: boolean;
            };
        };
    };
};

type UserDetailsRow = {
    birth_date: Date | null;
    gender: string | null;
};

type UserRow = {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    status: UserStatus;
    creation_timestamp: Date | null;
    profile_image: string | null;
    onboarding_completed: boolean | null;
    user_details: UserDetailsRow | null;
};

const mockedFindUnique = prisma.users.findUnique as unknown as jest.MockedFunction<
    (args: FindUniqueArgs) => Promise<UserRow | null>
>;

describe('getUserById', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('consulta usuario por id con el select esperado', async () => {
        mockedFindUnique.mockResolvedValue({
            id: 'user-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            phone: '999999999',
            status: USER_STATUS.ACTIVE,
            creation_timestamp: new Date('2026-01-01T00:00:00.000Z'),
            profile_image: 'https://example.com/avatar.png',
            onboarding_completed: true,
            user_details: {
                birth_date: new Date('1990-01-01T00:00:00.000Z'),
                gender: 'female',
            },
        });

        await getUserById('user-1');

        expect(mockedFindUnique).toHaveBeenCalledWith({
            where: { id: 'user-1' },
            select: {
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                status: true,
                creation_timestamp: true,
                profile_image: true,
                onboarding_completed: true,
                user_details: {
                    select: {
                        birth_date: true,
                        gender: true,
                    },
                },
            },
        });
    });

    it('retorna null cuando el usuario no existe', async () => {
        mockedFindUnique.mockResolvedValue(null);

        const result = await getUserById('missing-user');

        expect(result).toBeNull();
    });

    it('mapea correctamente el usuario cuando existe', async () => {
        const creationTimestamp = new Date('2026-01-01T00:00:00.000Z');
        const birthDate = new Date('1990-01-01T00:00:00.000Z');

        mockedFindUnique.mockResolvedValue({
            id: 'user-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            phone: '999999999',
            status: USER_STATUS.ACTIVE,
            creation_timestamp: creationTimestamp,
            profile_image: 'https://example.com/avatar.png',
            onboarding_completed: true,
            user_details: {
                birth_date: birthDate,
                gender: 'female',
            },
        });

        const result = await getUserById('user-1');

        expect(result).toEqual({
            id: 'user-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            phone: '999999999',
            profile_image: 'https://example.com/avatar.png',
            birth_date: birthDate,
            gender: 'female',
            status: USER_STATUS.ACTIVE,
            creation_timestamp: creationTimestamp,
            onboarding_completed: true,
        });
    });

    it('aplica defaults cuando Prisma devuelve campos nullable', async () => {
        mockedFindUnique.mockResolvedValue({
            id: 'user-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            phone: null,
            status: USER_STATUS.ACTIVE,
            creation_timestamp: null,
            profile_image: null,
            onboarding_completed: null,
            user_details: null,
        });

        const result = await getUserById('user-1');

        expect(result).toEqual({
            id: 'user-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            phone: null,
            profile_image: null,
            birth_date: null,
            gender: null,
            status: USER_STATUS.ACTIVE,
            creation_timestamp: null,
            onboarding_completed: false,
        });
    });
});