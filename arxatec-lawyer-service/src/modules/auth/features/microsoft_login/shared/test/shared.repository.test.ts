import bcrypt from 'bcrypt';
import crypto from 'crypto';

import prisma from '../../../../../../config/prisma_client';
import {
    COUNTRY,
    THEME,
    USER_STATUS,
    type UserStatus,
} from '../../../../../../types';
import {
    createFromMicrosoft,
    getByEmailMicrosoft,
} from '../data/shared.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        users: {
            findUnique: jest.fn(),
            create: jest.fn(),
        },
        user_details: {
            create: jest.fn(),
        },
        preferences: {
            create: jest.fn(),
        },
    },
}));

jest.mock('bcrypt', () => ({
    __esModule: true,
    default: {
        hash: jest.fn(),
    },
}));

jest.mock('crypto', () => ({
    __esModule: true,
    default: {
        randomBytes: jest.fn(),
    },
}));

type SelectedMicrosoftUserRow = {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    status: UserStatus;
    creation_timestamp: Date | null;
    profile_image: string | null;
};

type FindUniqueMicrosoftArgs = {
    where: {
        email: string;
    };
    select: {
        id: true;
        first_name: true;
        last_name: true;
        email: true;
        password: true;
        status: true;
        creation_timestamp: true;
        profile_image: true;
    };
};

type CreateMicrosoftUserArgs = {
    data: {
        email: string;
        first_name: string;
        last_name: string;
        password: string;
        status: 'active';
        profile_image: string | null;
    };
    select: {
        id: true;
        first_name: true;
        last_name: true;
        email: true;
        password: true;
        status: true;
        creation_timestamp: true;
        profile_image: true;
    };
};

type CreateUserDetailsArgs = {
    data: {
        user_id: string;
        gender: 'unspecified';
        birth_date: null;
    };
};

type CreatedUserDetailsRow = {
    user_id: string;
    gender: 'unspecified';
    birth_date: Date | null;
    dni: string | null;
    license_number: string | null;
    specialty: string | null;
    experience: number | null;
    biography: string | null;
    linkedin: string | null;
    address: string | null;
};

type CountryValue = (typeof COUNTRY)[keyof typeof COUNTRY];
type ThemeValue = (typeof THEME)[keyof typeof THEME];

type CreatePreferencesArgs = {
    data: {
        user_id: string;
        country: CountryValue;
        theme: ThemeValue;
    };
};

type CreatedPreferencesRow = {
    id: string;
    user_id: string;
    country: CountryValue;
    theme: ThemeValue;
    timezone: string | null;
};

const mockedPrismaUsersFindUnique = prisma.users.findUnique as unknown as jest.MockedFunction<
    (args: FindUniqueMicrosoftArgs) => Promise<SelectedMicrosoftUserRow | null>
>;

const mockedPrismaUsersCreate = prisma.users.create as unknown as jest.MockedFunction<
    (args: CreateMicrosoftUserArgs) => Promise<SelectedMicrosoftUserRow>
>;

const mockedPrismaUserDetailsCreate = prisma.user_details.create as unknown as jest.MockedFunction<
    (args: CreateUserDetailsArgs) => Promise<CreatedUserDetailsRow>
>;

const mockedPrismaPreferencesCreate = prisma.preferences.create as unknown as jest.MockedFunction<
    (args: CreatePreferencesArgs) => Promise<CreatedPreferencesRow>
>;

const mockedBcryptHash = bcrypt.hash as unknown as jest.MockedFunction<
    (data: string, salt: number) => Promise<string>
>;

const mockedCryptoRandomBytes = crypto.randomBytes as unknown as jest.MockedFunction<
    (size: number) => Buffer
>;

const CREATION_TIMESTAMP = new Date('2026-01-01T00:00:00.000Z');

function buildSelectedMicrosoftUserRow(
    overrides: Partial<SelectedMicrosoftUserRow> = {},
): SelectedMicrosoftUserRow {
    return {
        id: 'user-1',
        first_name: 'Ada',
        last_name: 'Lovelace',
        email: 'ada@example.com',
        password: 'hashed-password',
        status: USER_STATUS.ACTIVE,
        creation_timestamp: CREATION_TIMESTAMP,
        profile_image: 'https://example.com/avatar.png',
        ...overrides,
    };
}

function buildCreatedUserDetailsRow(userId: string): CreatedUserDetailsRow {
    return {
        user_id: userId,
        gender: 'unspecified',
        birth_date: null,
        dni: null,
        license_number: null,
        specialty: null,
        experience: null,
        biography: null,
        linkedin: null,
        address: null,
    };
}

function buildCreatedPreferencesRow(userId: string): CreatedPreferencesRow {
    return {
        id: 'preference-1',
        user_id: userId,
        country: COUNTRY.PE,
        theme: THEME.SYSTEM,
        timezone: 'America/Lima',
    };
}

describe('microsoft_login shared.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getByEmailMicrosoft', () => {
        it('consulta usuario por email usando el select esperado', async () => {
            mockedPrismaUsersFindUnique.mockResolvedValue(buildSelectedMicrosoftUserRow());

            await getByEmailMicrosoft('ada@example.com');

            expect(mockedPrismaUsersFindUnique).toHaveBeenCalledTimes(1);
            expect(mockedPrismaUsersFindUnique).toHaveBeenCalledWith({
                where: {
                    email: 'ada@example.com',
                },
                select: {
                    id: true,
                    first_name: true,
                    last_name: true,
                    email: true,
                    password: true,
                    status: true,
                    creation_timestamp: true,
                    profile_image: true,
                },
            });
        });

        it('retorna null cuando no encuentra usuario', async () => {
            mockedPrismaUsersFindUnique.mockResolvedValue(null);

            const result = await getByEmailMicrosoft('ada@example.com');

            expect(result).toBeNull();
        });

        it('retorna el usuario mapeado cuando existe', async () => {
            mockedPrismaUsersFindUnique.mockResolvedValue(
                buildSelectedMicrosoftUserRow({
                    id: 'user-1',
                    first_name: 'Ada',
                    last_name: 'Lovelace',
                    email: 'ada@example.com',
                    password: 'hashed-password',
                    status: USER_STATUS.ACTIVE,
                    creation_timestamp: CREATION_TIMESTAMP,
                    profile_image: 'https://example.com/avatar.png',
                }),
            );

            const result = await getByEmailMicrosoft('ada@example.com');

            expect(result).toEqual({
                id: 'user-1',
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
                status: USER_STATUS.ACTIVE,
                creation_timestamp: CREATION_TIMESTAMP,
                profile_image: 'https://example.com/avatar.png',
            });
        });

        it('mapea creation_timestamp y profile_image a undefined cuando Prisma devuelve null', async () => {
            mockedPrismaUsersFindUnique.mockResolvedValue(
                buildSelectedMicrosoftUserRow({
                    creation_timestamp: null,
                    profile_image: null,
                }),
            );

            const result = await getByEmailMicrosoft('ada@example.com');

            expect(result).toEqual({
                id: 'user-1',
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
                status: USER_STATUS.ACTIVE,
                creation_timestamp: undefined,
                profile_image: undefined,
            });
        });
    });

    describe('createFromMicrosoft', () => {
        it('crea usuario, user_details y preferences, y retorna el usuario mapeado', async () => {
            const randomBuffer = Buffer.alloc(24, 1);
            const randomHex = randomBuffer.toString('hex');
            const hashedPassword = 'hashed-random-password';
            const creationTimestamp = new Date('2026-01-02T00:00:00.000Z');

            mockedCryptoRandomBytes.mockReturnValue(randomBuffer);
            mockedBcryptHash.mockResolvedValue(hashedPassword);

            mockedPrismaUsersCreate.mockResolvedValue(
                buildSelectedMicrosoftUserRow({
                    id: 'user-2',
                    first_name: 'Ada',
                    last_name: 'Lovelace',
                    email: 'ada@example.com',
                    password: hashedPassword,
                    status: USER_STATUS.ACTIVE,
                    creation_timestamp: creationTimestamp,
                    profile_image: null,
                }),
            );

            mockedPrismaUserDetailsCreate.mockResolvedValue(buildCreatedUserDetailsRow('user-2'));
            mockedPrismaPreferencesCreate.mockResolvedValue(buildCreatedPreferencesRow('user-2'));

            const result = await createFromMicrosoft({
                email: 'ada@example.com',
                firstName: 'Ada',
                lastName: 'Lovelace',
                profileImage: '',
            });

            expect(mockedCryptoRandomBytes).toHaveBeenCalledTimes(1);
            expect(mockedCryptoRandomBytes).toHaveBeenCalledWith(24);

            expect(mockedBcryptHash).toHaveBeenCalledTimes(1);
            expect(mockedBcryptHash).toHaveBeenCalledWith(randomHex, 10);

            expect(mockedPrismaUsersCreate).toHaveBeenCalledTimes(1);
            expect(mockedPrismaUsersCreate).toHaveBeenCalledWith({
                data: {
                    email: 'ada@example.com',
                    first_name: 'Ada',
                    last_name: 'Lovelace',
                    password: hashedPassword,
                    status: 'active',
                    profile_image: null,
                },
                select: {
                    id: true,
                    first_name: true,
                    last_name: true,
                    email: true,
                    password: true,
                    status: true,
                    creation_timestamp: true,
                    profile_image: true,
                },
            });

            expect(mockedPrismaUserDetailsCreate).toHaveBeenCalledTimes(1);
            expect(mockedPrismaUserDetailsCreate).toHaveBeenCalledWith({
                data: {
                    user_id: 'user-2',
                    gender: 'unspecified',
                    birth_date: null,
                },
            });

            expect(mockedPrismaPreferencesCreate).toHaveBeenCalledTimes(1);
            expect(mockedPrismaPreferencesCreate).toHaveBeenCalledWith({
                data: {
                    user_id: 'user-2',
                    country: COUNTRY.PE,
                    theme: THEME.SYSTEM,
                },
            });

            expect(result).toEqual({
                id: 'user-2',
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: hashedPassword,
                status: USER_STATUS.ACTIVE,
                creation_timestamp: creationTimestamp,
                profile_image: undefined,
            });
        });

        it('usa profile_image cuando viene informado', async () => {
            const randomBuffer = Buffer.alloc(24, 2);
            const hashedPassword = 'hashed-random-password';
            const creationTimestamp = new Date('2026-01-03T00:00:00.000Z');
            const profileImage = 'https://example.com/avatar.png';

            mockedCryptoRandomBytes.mockReturnValue(randomBuffer);
            mockedBcryptHash.mockResolvedValue(hashedPassword);

            mockedPrismaUsersCreate.mockResolvedValue(
                buildSelectedMicrosoftUserRow({
                    id: 'user-3',
                    first_name: 'Ada',
                    last_name: 'Lovelace',
                    email: 'ada@example.com',
                    password: hashedPassword,
                    status: USER_STATUS.ACTIVE,
                    creation_timestamp: creationTimestamp,
                    profile_image: profileImage,
                }),
            );

            mockedPrismaUserDetailsCreate.mockResolvedValue(buildCreatedUserDetailsRow('user-3'));
            mockedPrismaPreferencesCreate.mockResolvedValue(buildCreatedPreferencesRow('user-3'));

            const result = await createFromMicrosoft({
                email: 'ada@example.com',
                firstName: 'Ada',
                lastName: 'Lovelace',
                profileImage,
            });

            expect(mockedPrismaUsersCreate).toHaveBeenCalledWith({
                data: {
                    email: 'ada@example.com',
                    first_name: 'Ada',
                    last_name: 'Lovelace',
                    password: hashedPassword,
                    status: 'active',
                    profile_image: profileImage,
                },
                select: {
                    id: true,
                    first_name: true,
                    last_name: true,
                    email: true,
                    password: true,
                    status: true,
                    creation_timestamp: true,
                    profile_image: true,
                },
            });

            expect(result).toEqual({
                id: 'user-3',
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: hashedPassword,
                status: USER_STATUS.ACTIVE,
                creation_timestamp: creationTimestamp,
                profile_image: profileImage,
            });
        });

        it('propaga error si falla bcrypt.hash antes de crear el usuario', async () => {
            mockedCryptoRandomBytes.mockReturnValue(Buffer.alloc(24, 3));
            mockedBcryptHash.mockRejectedValue(new Error('hash failed'));

            await expect(
                createFromMicrosoft({
                    email: 'ada@example.com',
                    firstName: 'Ada',
                    lastName: 'Lovelace',
                    profileImage: '',
                }),
            ).rejects.toThrow('hash failed');

            expect(mockedPrismaUsersCreate).not.toHaveBeenCalled();
            expect(mockedPrismaUserDetailsCreate).not.toHaveBeenCalled();
            expect(mockedPrismaPreferencesCreate).not.toHaveBeenCalled();
        });

        it('propaga error si falla la creación del usuario', async () => {
            mockedCryptoRandomBytes.mockReturnValue(Buffer.alloc(24, 4));
            mockedBcryptHash.mockResolvedValue('hashed-random-password');
            mockedPrismaUsersCreate.mockRejectedValue(new Error('users create failed'));

            await expect(
                createFromMicrosoft({
                    email: 'ada@example.com',
                    firstName: 'Ada',
                    lastName: 'Lovelace',
                    profileImage: '',
                }),
            ).rejects.toThrow('users create failed');

            expect(mockedPrismaUserDetailsCreate).not.toHaveBeenCalled();
            expect(mockedPrismaPreferencesCreate).not.toHaveBeenCalled();
        });

        it('propaga error si falla la creación de user_details', async () => {
            mockedCryptoRandomBytes.mockReturnValue(Buffer.alloc(24, 5));
            mockedBcryptHash.mockResolvedValue('hashed-random-password');

            mockedPrismaUsersCreate.mockResolvedValue(
                buildSelectedMicrosoftUserRow({
                    id: 'user-4',
                }),
            );

            mockedPrismaUserDetailsCreate.mockRejectedValue(new Error('user_details failed'));

            await expect(
                createFromMicrosoft({
                    email: 'ada@example.com',
                    firstName: 'Ada',
                    lastName: 'Lovelace',
                    profileImage: '',
                }),
            ).rejects.toThrow('user_details failed');

            expect(mockedPrismaPreferencesCreate).not.toHaveBeenCalled();
        });

        it('propaga error si falla la creación de preferences', async () => {
            mockedCryptoRandomBytes.mockReturnValue(Buffer.alloc(24, 6));
            mockedBcryptHash.mockResolvedValue('hashed-random-password');

            mockedPrismaUsersCreate.mockResolvedValue(
                buildSelectedMicrosoftUserRow({
                    id: 'user-5',
                }),
            );

            mockedPrismaUserDetailsCreate.mockResolvedValue(buildCreatedUserDetailsRow('user-5'));
            mockedPrismaPreferencesCreate.mockRejectedValue(new Error('preferences failed'));

            await expect(
                createFromMicrosoft({
                    email: 'ada@example.com',
                    firstName: 'Ada',
                    lastName: 'Lovelace',
                    profileImage: '',
                }),
            ).rejects.toThrow('preferences failed');
        });
    });
});