import { redisClient } from '../../../../../../config';
import { TEMP_CODE_KEY, TEMP_USER_KEY } from '../../../../utils';
import { createTemporaryCode, getTemporaryUser } from '../data/resend.repository';

jest.mock('../../../../../../config', () => ({
    redisClient: {
        get: jest.fn(),
        set: jest.fn(),
    },
}));

const mockedRedisGet = redisClient.get as jest.MockedFunction<typeof redisClient.get>;
const mockedRedisSet = redisClient.set as jest.MockedFunction<typeof redisClient.set>;

describe('registration resend.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getTemporaryUser', () => {
        it('obtiene el usuario temporal usando la key del email recibido', async () => {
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

        it('retorna null cuando Redis no tiene usuario temporal', async () => {
            mockedRedisGet.mockResolvedValue(null);

            const result = await getTemporaryUser('ada@example.com');

            expect(mockedRedisGet).toHaveBeenCalledWith(TEMP_USER_KEY('ada@example.com'));
            expect(result).toBeNull();
        });
    });

    describe('createTemporaryCode', () => {
        it('normaliza email, guarda payload del código y configura TTL de 15 minutos', async () => {
            mockedRedisSet.mockResolvedValue('OK');

            await createTemporaryCode('  ADA@EXAMPLE.COM  ', '1234');

            expect(mockedRedisSet).toHaveBeenCalledTimes(1);
            expect(mockedRedisSet).toHaveBeenCalledWith(
                TEMP_CODE_KEY('ada@example.com'),
                JSON.stringify({
                    email: 'ada@example.com',
                    code: '1234',
                }),
                {
                    EX: 15 * 60,
                },
            );
        });

        it('propaga error cuando Redis set falla', async () => {
            mockedRedisSet.mockRejectedValue(new Error('redis failed'));

            await expect(createTemporaryCode('ada@example.com', '1234')).rejects.toThrow(
                'redis failed',
            );
        });
    });
});