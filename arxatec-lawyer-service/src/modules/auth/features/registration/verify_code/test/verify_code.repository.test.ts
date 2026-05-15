import prisma from '../../../../../../config/prisma_client';
import { redisClient } from '../../../../../../config';
import { COUNTRY, THEME, USER_STATUS } from '../../../../../../types';
import { TEMP_CODE_KEY, TEMP_USER_KEY } from '../../../../utils';
import {
    createUser,
    getTemporaryCode,
    getTemporaryUser,
    removeTemporaryUser,
    type CreateVerifiedUserInput,
} from '../data/verify_code.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        $transaction: jest.fn(),
    },
}));

jest.mock('../../../../../../config', () => ({
    redisClient: {
        get: jest.fn(),
        del: jest.fn(),
    },
}));

type UserStatusValue = (typeof USER_STATUS)[keyof typeof USER_STATUS];
type CountryValue = (typeof COUNTRY)[keyof typeof COUNTRY];
type ThemeValue = (typeof THEME)[keyof typeof THEME];

type CreatedUserRow = {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    status: UserStatusValue;
    creation_timestamp: Date;
};

type TransactionClientMock = {
    users: {
        create: jest.MockedFunction<
            (args: {
                data: {
                    first_name: string;
                    last_name: string;
                    email: string;
                    password: string;
                    status: UserStatusValue;
                };
            }) => Promise<CreatedUserRow>
        >;
    };
    user_details: {
        create: jest.MockedFunction<
            (args: {
                data: {
                    user_id: string;
                };
            }) => Promise<{ id: string }>
        >;
    };
    preferences: {
        create: jest.MockedFunction<
            (args: {
                data: {
                    user_id: string;
                    country: CountryValue;
                    theme: ThemeValue;
                };
            }) => Promise<{ id: string }>
        >;
    };
};

const mockedTransaction = prisma.$transaction as unknown as jest.MockedFunction<
    <T>(callback: (tx: TransactionClientMock) => Promise<T>) => Promise<T>
>;

const mockedRedisGet = redisClient.get as jest.MockedFunction<typeof redisClient.get>;
const mockedRedisDel = redisClient.del as jest.MockedFunction<typeof redisClient.del>;

const makeTx = (): TransactionClientMock => ({
    users: {
        create: jest.fn(),
    },
    user_details: {
        create: jest.fn(),
    },
    preferences: {
        create: jest.fn(),
    },
});

const input: CreateVerifiedUserInput = {
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: '  ADA@EXAMPLE.COM  ',
    password: 'hashed-password',
};

const createdUser: CreatedUserRow = {
    id: 'user-1',
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    password: 'hashed-password',
    status: USER_STATUS.ACTIVE,
    creation_timestamp: new Date('2026-01-01T00:00:00.000Z'),
};

describe('registration verify_code.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createUser', () => {
        it('crea usuario, detalles y preferencias dentro de una transacción', async () => {
            const tx = makeTx();

            tx.users.create.mockResolvedValue(createdUser);
            tx.user_details.create.mockResolvedValue({ id: 'detail-1' });
            tx.preferences.create.mockResolvedValue({ id: 'preference-1' });

            mockedTransaction.mockImplementation(async (callback) => callback(tx));

            const result = await createUser(input);

            expect(mockedTransaction).toHaveBeenCalledTimes(1);

            expect(tx.users.create).toHaveBeenCalledTimes(1);
            expect(tx.users.create).toHaveBeenCalledWith({
                data: {
                    first_name: 'Ada',
                    last_name: 'Lovelace',
                    email: 'ada@example.com',
                    password: 'hashed-password',
                    status: USER_STATUS.ACTIVE,
                },
            });

            expect(tx.user_details.create).toHaveBeenCalledTimes(1);
            expect(tx.user_details.create).toHaveBeenCalledWith({
                data: {
                    user_id: 'user-1',
                },
            });

            expect(tx.preferences.create).toHaveBeenCalledTimes(1);
            expect(tx.preferences.create).toHaveBeenCalledWith({
                data: {
                    user_id: 'user-1',
                    country: COUNTRY.PE,
                    theme: THEME.SYSTEM,
                },
            });

            expect(result).toEqual({
                id: 'user-1',
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
                status: USER_STATUS.ACTIVE,
                creation_timestamp: new Date('2026-01-01T00:00:00.000Z'),
            });
        });

        it('propaga error cuando falla la creación del usuario', async () => {
            const tx = makeTx();

            tx.users.create.mockRejectedValue(new Error('user create failed'));

            mockedTransaction.mockImplementation(async (callback) => callback(tx));

            await expect(createUser(input)).rejects.toThrow('user create failed');

            expect(tx.user_details.create).not.toHaveBeenCalled();
            expect(tx.preferences.create).not.toHaveBeenCalled();
        });

        it('propaga error cuando falla la creación de user_details', async () => {
            const tx = makeTx();

            tx.users.create.mockResolvedValue(createdUser);
            tx.user_details.create.mockRejectedValue(new Error('details failed'));

            mockedTransaction.mockImplementation(async (callback) => callback(tx));

            await expect(createUser(input)).rejects.toThrow('details failed');

            expect(tx.preferences.create).not.toHaveBeenCalled();
        });

        it('propaga error cuando falla la creación de preferences', async () => {
            const tx = makeTx();

            tx.users.create.mockResolvedValue(createdUser);
            tx.user_details.create.mockResolvedValue({ id: 'detail-1' });
            tx.preferences.create.mockRejectedValue(new Error('preferences failed'));

            mockedTransaction.mockImplementation(async (callback) => callback(tx));

            await expect(createUser(input)).rejects.toThrow('preferences failed');
        });
    });

    describe('getTemporaryCode', () => {
        it('obtiene el código temporal desde Redis', async () => {
            const payload = JSON.stringify({
                email: 'ada@example.com',
                code: '1234',
            });

            mockedRedisGet.mockResolvedValue(payload);

            const result = await getTemporaryCode('ada@example.com');

            expect(mockedRedisGet).toHaveBeenCalledTimes(1);
            expect(mockedRedisGet).toHaveBeenCalledWith(TEMP_CODE_KEY('ada@example.com'));
            expect(result).toBe(payload);
        });
    });

    describe('getTemporaryUser', () => {
        it('obtiene el usuario temporal desde Redis', async () => {
            const payload = JSON.stringify({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
            });

            mockedRedisGet.mockResolvedValue(payload);

            const result = await getTemporaryUser('ada@example.com');

            expect(mockedRedisGet).toHaveBeenCalledTimes(1);
            expect(mockedRedisGet).toHaveBeenCalledWith(TEMP_USER_KEY('ada@example.com'));
            expect(result).toBe(payload);
        });
    });

    describe('removeTemporaryUser', () => {
        it('elimina código y usuario temporal desde Redis', async () => {
            mockedRedisDel.mockResolvedValue(1);

            await removeTemporaryUser('ada@example.com');

            expect(mockedRedisDel).toHaveBeenCalledTimes(2);
            expect(mockedRedisDel).toHaveBeenNthCalledWith(1, TEMP_CODE_KEY('ada@example.com'));
            expect(mockedRedisDel).toHaveBeenNthCalledWith(2, TEMP_USER_KEY('ada@example.com'));
        });
    });
});