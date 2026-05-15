import { redisClient } from '../../../../../../config/redis';
import { TEMP_PASSWORD_RESET_CODE_KEY } from '../../../../utils';
import { createTemporaryCode } from '../data/request.repository';

jest.mock('../../../../../../config/redis', () => ({
    redisClient: {
        set: jest.fn(),
    },
}));

type RedisSetOptions = {
    EX: number;
};

type RedisSetArgs = [
    key: string,
    value: string,
    options: RedisSetOptions,
];

const mockedRedisSet = redisClient.set as unknown as jest.MockedFunction<
    (...args: RedisSetArgs) => Promise<string | null>
>;

describe('password_reset request.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createTemporaryCode', () => {
        it('normaliza email, serializa payload y guarda código temporal en Redis con TTL de 15 minutos', async () => {
            mockedRedisSet.mockResolvedValue('OK');

            await createTemporaryCode('  ADA@EXAMPLE.COM  ', '123456');

            expect(mockedRedisSet).toHaveBeenCalledTimes(1);
            expect(mockedRedisSet).toHaveBeenCalledWith(
                TEMP_PASSWORD_RESET_CODE_KEY('ada@example.com'),
                JSON.stringify({
                    email: 'ada@example.com',
                    code: '123456',
                }),
                {
                    EX: 15 * 60,
                },
            );
        });

        it('propaga error cuando Redis falla', async () => {
            mockedRedisSet.mockRejectedValue(new Error('redis failed'));

            await expect(
                createTemporaryCode('ada@example.com', '123456'),
            ).rejects.toThrow('redis failed');
        });
    });
});