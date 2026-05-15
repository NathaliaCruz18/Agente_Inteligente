import bcrypt from 'bcrypt';
import crypto from 'crypto';

import prisma from '../../../../../../config/prisma_client';
import { COUNTRY, THEME, USER_STATUS, type UserStatus } from '../../../../../../types';
import { createFromGoogle, getByEmailGoogle } from '../data/shared.repository';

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

type SelectedGoogleUserRow = {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    status: UserStatus;
    creation_timestamp: Date;
    profile_image: string | null;
    onboarding_completed: boolean | null;
};

type CreatedGoogleUserRow = {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    status: UserStatus;
    creation_timestamp: Date;
    profile_image: string | null;
};

type FindUniqueGoogleArgs = {
    where: { email: string };
    select: {
        id: true;
        first_name: true;
        last_name: true;
        email: true;
        password: true;
        status: true;
        creation_timestamp: true;
        profile_image: true;
        onboarding_completed: true;
    };
};

type CreateGoogleUserArgs = {
    data: {
        email: string;
        first_name: string;
        last_name: string;
        password: string;
        status: 'active';
        profile_image: string;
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

const mockedBcryptHash = bcrypt.hash as unknown as jest.MockedFunction<
    (data: string, salt: number) => Promise<string>
>;

const mockedRandomBytes = crypto.randomBytes as unknown as jest.MockedFunction<
    (size: number) => Buffer
>;

const mockedPrismaUsersFindUnique = prisma.users.findUnique as unknown as jest.MockedFunction<
    (args: FindUniqueGoogleArgs) => Promise<SelectedGoogleUserRow | null>
>;

const mockedPrismaUsersCreate = prisma.users.create as unknown as jest.MockedFunction<
    (args: CreateGoogleUserArgs) => Promise<CreatedGoogleUserRow>
>;

const mockedPrismaUserDetailsCreate = prisma.user_details.create as unknown as jest.MockedFunction<
    (args: CreateUserDetailsArgs) => Promise<CreatedUserDetailsRow>
>;

const mockedPrismaPreferencesCreate = prisma.preferences.create as unknown as jest.MockedFunction<
    (args: CreatePreferencesArgs) => Promise<CreatedPreferencesRow>
>;

const CREATION_TIMESTAMP = new Date('2026-01-01T00:00:00.000Z');

function buildSelectedGoogleUserRow(
    overrides: Partial<SelectedGoogleUserRow> = {},
): SelectedGoogleUserRow {
    return {
        id: 'user-1',
        first_name: 'Ada',
        last_name: 'Lovelace',
        email: 'ada@example.com',
        password: 'hashed-password',
        status: USER_STATUS.ACTIVE,
        creation_timestamp: CREATION_TIMESTAMP,
        profile_image: 'https://example.com/avatar.png',
        onboarding_completed: false,
        ...overrides,
    };
}

function buildCreatedGoogleUserRow(
    overrides: Partial<CreatedGoogleUserRow> = {},
): CreatedGoogleUserRow {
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

describe('google_login shared.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getByEmailGoogle', () => {
        it('normaliza email y consulta con el select esperado', async () => {
            mockedPrismaUsersFindUnique.mockResolvedValue(buildSelectedGoogleUserRow());

            await getByEmailGoogle('  ADA@EXAMPLE.COM  ');

            expect(mockedPrismaUsersFindUnique).toHaveBeenCalledTimes(1);
            expect(mockedPrismaUsersFindUnique).toHaveBeenCalledWith({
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

        it('retorna null cuando el usuario no existe', async () => {
            mockedPrismaUsersFindUnique.mockResolvedValue(null);

            const result = await getByEmailGoogle('ada@example.com');

            expect(result).toBeNull();
        });

        it('retorna el usuario mapeado correctamente cuando existe', async () => {
            mockedPrismaUsersFindUnique.mockResolvedValue(
                buildSelectedGoogleUserRow({
                    profile_image: null,
                    onboarding_completed: true,
                }),
            );

            const result = await getByEmailGoogle('ada@example.com');

            expect(result).toEqual({
                id: 'user-1',
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
                status: USER_STATUS.ACTIVE,
                creation_timestamp: CREATION_TIMESTAMP,
                profile_image: undefined,
                onboarding_completed: true,
            });
        });

        it('retorna onboarding_completed false cuando Prisma devuelve null', async () => {
            mockedPrismaUsersFindUnique.mockResolvedValue(
                buildSelectedGoogleUserRow({
                    onboarding_completed: null,
                }),
            );

            const result = await getByEmailGoogle('ada@example.com');

            expect(result).toEqual({
                id: 'user-1',
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
                status: USER_STATUS.ACTIVE,
                creation_timestamp: CREATION_TIMESTAMP,
                profile_image: 'https://example.com/avatar.png',
                onboarding_completed: false,
            });
        });
    });

    describe('createFromGoogle', () => {
        it('crea usuario, user_details y preferences, y retorna el usuario mapeado', async () => {
            const randomBuffer = Buffer.alloc(24, 1);
            const randomHex = randomBuffer.toString('hex');
            const hashedPassword = 'hashed-random-password';
            const creationTimestamp = new Date('2026-02-01T00:00:00.000Z');

            mockedRandomBytes.mockReturnValue(randomBuffer);
            mockedBcryptHash.mockResolvedValue(hashedPassword);

            mockedPrismaUsersCreate.mockResolvedValue(
                buildCreatedGoogleUserRow({
                    id: 'user-2',
                    first_name: 'Grace',
                    last_name: 'Hopper',
                    email: 'grace@example.com',
                    password: hashedPassword,
                    profile_image: 'https://example.com/grace.png',
                    creation_timestamp: creationTimestamp,
                }),
            );

            mockedPrismaUserDetailsCreate.mockResolvedValue(buildCreatedUserDetailsRow('user-2'));
            mockedPrismaPreferencesCreate.mockResolvedValue(buildCreatedPreferencesRow('user-2'));

            const result = await createFromGoogle({
                email: 'grace@example.com',
                firstName: 'Grace',
                lastName: 'Hopper',
                profileImage: 'https://example.com/grace.png',
            });

            expect(mockedRandomBytes).toHaveBeenCalledTimes(1);
            expect(mockedRandomBytes).toHaveBeenCalledWith(24);

            expect(mockedBcryptHash).toHaveBeenCalledTimes(1);
            expect(mockedBcryptHash).toHaveBeenCalledWith(randomHex, 10);

            expect(mockedPrismaUsersCreate).toHaveBeenCalledTimes(1);
            expect(mockedPrismaUsersCreate).toHaveBeenCalledWith({
                data: {
                    email: 'grace@example.com',
                    first_name: 'Grace',
                    last_name: 'Hopper',
                    password: hashedPassword,
                    status: 'active',
                    profile_image: 'https://example.com/grace.png',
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
                first_name: 'Grace',
                last_name: 'Hopper',
                email: 'grace@example.com',
                password: hashedPassword,
                status: USER_STATUS.ACTIVE,
                creation_timestamp: creationTimestamp,
                profile_image: 'https://example.com/grace.png',
            });
        });

        it('retorna profile_image como undefined cuando Prisma devuelve null', async () => {
            const randomBuffer = Buffer.alloc(24, 2);
            const hashedPassword = 'hashed-random-password';
            const creationTimestamp = new Date('2026-03-01T00:00:00.000Z');

            mockedRandomBytes.mockReturnValue(randomBuffer);
            mockedBcryptHash.mockResolvedValue(hashedPassword);

            mockedPrismaUsersCreate.mockResolvedValue(
                buildCreatedGoogleUserRow({
                    id: 'user-3',
                    first_name: 'Alan',
                    last_name: 'Turing',
                    email: 'alan@example.com',
                    password: hashedPassword,
                    profile_image: null,
                    creation_timestamp: creationTimestamp,
                }),
            );

            mockedPrismaUserDetailsCreate.mockResolvedValue(buildCreatedUserDetailsRow('user-3'));
            mockedPrismaPreferencesCreate.mockResolvedValue(buildCreatedPreferencesRow('user-3'));

            const result = await createFromGoogle({
                email: 'alan@example.com',
                firstName: 'Alan',
                lastName: 'Turing',
                profileImage: '',
            });

            expect(result).toEqual({
                id: 'user-3',
                first_name: 'Alan',
                last_name: 'Turing',
                email: 'alan@example.com',
                password: hashedPassword,
                status: USER_STATUS.ACTIVE,
                creation_timestamp: creationTimestamp,
                profile_image: undefined,
            });
        });

        it('propaga error si falla el hash antes de crear el usuario', async () => {
            mockedRandomBytes.mockReturnValue(Buffer.alloc(24, 3));
            mockedBcryptHash.mockRejectedValue(new Error('hash failed'));

            await expect(
                createFromGoogle({
                    email: 'ada@example.com',
                    firstName: 'Ada',
                    lastName: 'Lovelace',
                    profileImage: 'https://example.com/ada.png',
                }),
            ).rejects.toThrow('hash failed');

            expect(mockedPrismaUsersCreate).not.toHaveBeenCalled();
            expect(mockedPrismaUserDetailsCreate).not.toHaveBeenCalled();
            expect(mockedPrismaPreferencesCreate).not.toHaveBeenCalled();
        });

        it('propaga error si falla la creación del usuario', async () => {
            mockedRandomBytes.mockReturnValue(Buffer.alloc(24, 4));
            mockedBcryptHash.mockResolvedValue('hashed-random-password');
            mockedPrismaUsersCreate.mockRejectedValue(new Error('users create failed'));

            await expect(
                createFromGoogle({
                    email: 'ada@example.com',
                    firstName: 'Ada',
                    lastName: 'Lovelace',
                    profileImage: 'https://example.com/ada.png',
                }),
            ).rejects.toThrow('users create failed');

            expect(mockedPrismaUserDetailsCreate).not.toHaveBeenCalled();
            expect(mockedPrismaPreferencesCreate).not.toHaveBeenCalled();
        });

        it('propaga error si falla la creación de user_details', async () => {
            mockedRandomBytes.mockReturnValue(Buffer.alloc(24, 5));
            mockedBcryptHash.mockResolvedValue('hashed-random-password');

            mockedPrismaUsersCreate.mockResolvedValue(
                buildCreatedGoogleUserRow({
                    id: 'user-4',
                }),
            );

            mockedPrismaUserDetailsCreate.mockRejectedValue(new Error('user_details failed'));

            await expect(
                createFromGoogle({
                    email: 'ada@example.com',
                    firstName: 'Ada',
                    lastName: 'Lovelace',
                    profileImage: 'https://example.com/ada.png',
                }),
            ).rejects.toThrow('user_details failed');

            expect(mockedPrismaPreferencesCreate).not.toHaveBeenCalled();
        });

        it('propaga error si falla la creación de preferences', async () => {
            mockedRandomBytes.mockReturnValue(Buffer.alloc(24, 6));
            mockedBcryptHash.mockResolvedValue('hashed-random-password');

            mockedPrismaUsersCreate.mockResolvedValue(
                buildCreatedGoogleUserRow({
                    id: 'user-5',
                }),
            );

            mockedPrismaUserDetailsCreate.mockResolvedValue(buildCreatedUserDetailsRow('user-5'));
            mockedPrismaPreferencesCreate.mockRejectedValue(new Error('preferences failed'));

            await expect(
                createFromGoogle({
                    email: 'ada@example.com',
                    firstName: 'Ada',
                    lastName: 'Lovelace',
                    profileImage: 'https://example.com/ada.png',
                }),
            ).rejects.toThrow('preferences failed');
        });
    });
});