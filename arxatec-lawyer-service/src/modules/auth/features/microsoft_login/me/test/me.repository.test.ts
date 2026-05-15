import prisma from '../../../../../../config/prisma_client';
import { getUserById } from '../data/me.repository';
import { USER_STATUS } from '../../../../../../types';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        users: {
            findUnique: jest.fn(),
        },
    },
}));

type UserDetailsRow = {
    birth_date: Date | null;
    gender: string | null;
};

type SelectedUserRow = {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    status: string;
    creation_timestamp: Date | null;
    profile_image: string | null;
    onboarding_completed: boolean | null;
    user_details: UserDetailsRow | null;
};

type FindUniqueArgs = {
    where: {
        id: string;
    };
    select: {
        id: true;
        first_name: true;
        last_name: true;
        email: true;
        phone: true;
        status: true;
        creation_timestamp: true;
        profile_image: true;
        onboarding_completed: true;
        user_details: {
            select: {
                birth_date: true;
                gender: true;
            };
        };
    };
};

const mockedPrismaUsersFindUnique = prisma.users.findUnique as unknown as jest.MockedFunction<
    (args: FindUniqueArgs) => Promise<SelectedUserRow | null>
>;

const CREATION_TIMESTAMP = new Date('2026-01-01T00:00:00.000Z');
const BIRTH_DATE = new Date('1990-05-10T00:00:00.000Z');

function buildSelectedUserRow(overrides: Partial<SelectedUserRow> = {}): SelectedUserRow {
    return {
        id: 'user-1',
        first_name: 'Ada',
        last_name: 'Lovelace',
        email: 'ada@example.com',
        phone: '+51999999999',
        status: USER_STATUS.ACTIVE,
        creation_timestamp: CREATION_TIMESTAMP,
        profile_image: 'https://example.com/avatar.png',
        onboarding_completed: true,
        user_details: {
            birth_date: BIRTH_DATE,
            gender: 'female',
        },
        ...overrides,
    };
}

describe('microsoft_login me.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('consulta el usuario por id usando el select esperado', async () => {
        mockedPrismaUsersFindUnique.mockResolvedValue(buildSelectedUserRow());

        await getUserById('user-1');

        expect(mockedPrismaUsersFindUnique).toHaveBeenCalledTimes(1);
        expect(mockedPrismaUsersFindUnique).toHaveBeenCalledWith({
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
        mockedPrismaUsersFindUnique.mockResolvedValue(null);

        const result = await getUserById('missing-user');

        expect(result).toBeNull();
    });

    it('retorna el usuario mapeado cuando existe con todos sus datos', async () => {
        mockedPrismaUsersFindUnique.mockResolvedValue(buildSelectedUserRow());

        const result = await getUserById('user-1');

        expect(result).toEqual({
            id: 'user-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            phone: '+51999999999',
            profile_image: 'https://example.com/avatar.png',
            birth_date: BIRTH_DATE,
            gender: 'female',
            status: USER_STATUS.ACTIVE,
            creation_timestamp: CREATION_TIMESTAMP,
            onboarding_completed: true,
        });
    });

    it('normaliza campos opcionales a null y onboarding_completed a false', async () => {
        mockedPrismaUsersFindUnique.mockResolvedValue(
            buildSelectedUserRow({
                phone: null,
                profile_image: null,
                creation_timestamp: null,
                onboarding_completed: null,
                user_details: null,
            }),
        );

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

    it('normaliza birth_date y gender a null cuando user_details existe pero sus campos son null', async () => {
        mockedPrismaUsersFindUnique.mockResolvedValue(
            buildSelectedUserRow({
                user_details: {
                    birth_date: null,
                    gender: null,
                },
            }),
        );

        const result = await getUserById('user-1');

        expect(result).toEqual({
            id: 'user-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            phone: '+51999999999',
            profile_image: 'https://example.com/avatar.png',
            birth_date: null,
            gender: null,
            status: USER_STATUS.ACTIVE,
            creation_timestamp: CREATION_TIMESTAMP,
            onboarding_completed: true,
        });
    });
});