import { redisClient } from '../../../../../../config';
import { TEMP_CODE_KEY, TEMP_USER_KEY } from '../../../../utils';
import { createTemporaryUser } from '../data/request.repository';

jest.mock('../../../../../../config', () => ({
    redisClient: {
        set: jest.fn(),
    },
}));

const mockedRedisSet = redisClient.set as jest.MockedFunction<typeof redisClient.set>;

describe('registration request.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('guarda código temporal y usuario temporal en Redis con email normalizado', async () => {
        mockedRedisSet.mockResolvedValueOnce('OK');
        mockedRedisSet.mockResolvedValueOnce('OK');

        const result = await createTemporaryUser(
            {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: '  ADA@EXAMPLE.COM  ',
                password: 'hashed-password',
            },
            '1234',
        );

        expect(result).toBe(true);

        expect(mockedRedisSet).toHaveBeenCalledTimes(2);

        expect(mockedRedisSet).toHaveBeenNthCalledWith(
            1,
            TEMP_CODE_KEY('ada@example.com'),
            JSON.stringify({
                email: 'ada@example.com',
                code: '1234',
            }),
            {
                EX: 15 * 60,
                NX: true,
            },
        );

        expect(mockedRedisSet).toHaveBeenNthCalledWith(
            2,
            TEMP_USER_KEY('ada@example.com'),
            JSON.stringify({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
            }),
            {
                EX: 60 * 60 * 24,
            },
        );
    });

    it('retorna false y no guarda usuario temporal cuando ya existe un código activo', async () => {
        mockedRedisSet.mockResolvedValueOnce(null);

        const result = await createTemporaryUser(
            {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
            },
            '1234',
        );

        expect(result).toBe(false);

        expect(mockedRedisSet).toHaveBeenCalledTimes(1);
        expect(mockedRedisSet).toHaveBeenCalledWith(
            TEMP_CODE_KEY('ada@example.com'),
            JSON.stringify({
                email: 'ada@example.com',
                code: '1234',
            }),
            {
                EX: 15 * 60,
                NX: true,
            },
        );
    });

    it('propaga error si Redis falla al guardar el código', async () => {
        mockedRedisSet.mockRejectedValueOnce(new Error('redis failed'));

        await expect(
            createTemporaryUser(
                {
                    first_name: 'Ada',
                    last_name: 'Lovelace',
                    email: 'ada@example.com',
                    password: 'hashed-password',
                },
                '1234',
            ),
        ).rejects.toThrow('redis failed');

        expect(mockedRedisSet).toHaveBeenCalledTimes(1);
    });

    it('propaga error si Redis falla al guardar el usuario temporal', async () => {
        mockedRedisSet.mockResolvedValueOnce('OK');
        mockedRedisSet.mockRejectedValueOnce(new Error('redis user failed'));

        await expect(
            createTemporaryUser(
                {
                    first_name: 'Ada',
                    last_name: 'Lovelace',
                    email: 'ada@example.com',
                    password: 'hashed-password',
                },
                '1234',
            ),
        ).rejects.toThrow('redis user failed');

        expect(mockedRedisSet).toHaveBeenCalledTimes(2);
    });
});