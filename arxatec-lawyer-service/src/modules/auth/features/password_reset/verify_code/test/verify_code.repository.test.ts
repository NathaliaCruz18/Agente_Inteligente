import { redisClient } from '../../../../../../config/redis';
import {
    TEMP_PASSWORD_RESET_ATTEMPTS_KEY,
    TEMP_PASSWORD_RESET_CODE_KEY,
} from '../../../../utils';
import {
    getTemporaryCode,
    removeTemporaryCode,
    incrementAttempts,
    getAttempts,
    resetAttempts,
    getCodeTTLSeconds,
    syncAttemptsTTL,
} from '../data/verify_code.repository';

jest.mock('../../../../../../config/redis', () => ({
    redisClient: {
        get: jest.fn(),
        del: jest.fn(),
        incr: jest.fn(),
        ttl: jest.fn(),
        expire: jest.fn(),
    },
}));

const mockedRedisGet = redisClient.get as unknown as jest.MockedFunction<
    (key: string) => Promise<string | null>
>;

const mockedRedisDel = redisClient.del as unknown as jest.MockedFunction<
    (key: string) => Promise<number>
>;

const mockedRedisIncr = redisClient.incr as unknown as jest.MockedFunction<
    (key: string) => Promise<number>
>;

const mockedRedisTtl = redisClient.ttl as unknown as jest.MockedFunction<
    (key: string) => Promise<number>
>;

const mockedRedisExpire = redisClient.expire as unknown as jest.MockedFunction<
    (key: string, seconds: number) => Promise<boolean>
>;

describe('password_reset verify_code.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getTemporaryCode', () => {
        it('obtiene el código temporal desde Redis usando la key esperada', async () => {
            const payload = JSON.stringify({
                email: 'ada@example.com',
                code: '1234',
            });

            mockedRedisGet.mockResolvedValue(payload);

            const result = await getTemporaryCode('ada@example.com');

            expect(mockedRedisGet).toHaveBeenCalledTimes(1);
            expect(mockedRedisGet).toHaveBeenCalledWith(
                TEMP_PASSWORD_RESET_CODE_KEY('ada@example.com'),
            );
            expect(result).toBe(payload);
        });

        it('retorna null cuando Redis no encuentra código temporal', async () => {
            mockedRedisGet.mockResolvedValue(null);

            const result = await getTemporaryCode('ada@example.com');

            expect(result).toBeNull();
        });
    });

    describe('removeTemporaryCode', () => {
        it('elimina el código temporal desde Redis', async () => {
            mockedRedisDel.mockResolvedValue(1);

            await removeTemporaryCode('ada@example.com');

            expect(mockedRedisDel).toHaveBeenCalledTimes(1);
            expect(mockedRedisDel).toHaveBeenCalledWith(
                TEMP_PASSWORD_RESET_CODE_KEY('ada@example.com'),
            );
        });

        it('propaga error cuando Redis falla al eliminar el código temporal', async () => {
            mockedRedisDel.mockRejectedValue(new Error('redis del failed'));

            await expect(removeTemporaryCode('ada@example.com')).rejects.toThrow(
                'redis del failed',
            );
        });
    });

    describe('incrementAttempts', () => {
        it('incrementa los intentos y retorna el contador actualizado', async () => {
            mockedRedisIncr.mockResolvedValue(3);

            const result = await incrementAttempts('ada@example.com');

            expect(mockedRedisIncr).toHaveBeenCalledTimes(1);
            expect(mockedRedisIncr).toHaveBeenCalledWith(
                TEMP_PASSWORD_RESET_ATTEMPTS_KEY('ada@example.com'),
            );
            expect(result).toBe(3);
        });
    });

    describe('getAttempts', () => {
        it('retorna el número de intentos cuando existe valor en Redis', async () => {
            mockedRedisGet.mockResolvedValue('4');

            const result = await getAttempts('ada@example.com');

            expect(mockedRedisGet).toHaveBeenCalledTimes(1);
            expect(mockedRedisGet).toHaveBeenCalledWith(
                TEMP_PASSWORD_RESET_ATTEMPTS_KEY('ada@example.com'),
            );
            expect(result).toBe(4);
        });

        it('retorna 0 cuando no existe valor en Redis', async () => {
            mockedRedisGet.mockResolvedValue(null);

            const result = await getAttempts('ada@example.com');

            expect(result).toBe(0);
        });
    });

    describe('resetAttempts', () => {
        it('elimina la key de intentos desde Redis', async () => {
            mockedRedisDel.mockResolvedValue(1);

            await resetAttempts('ada@example.com');

            expect(mockedRedisDel).toHaveBeenCalledTimes(1);
            expect(mockedRedisDel).toHaveBeenCalledWith(
                TEMP_PASSWORD_RESET_ATTEMPTS_KEY('ada@example.com'),
            );
        });
    });

    describe('getCodeTTLSeconds', () => {
        it('retorna el TTL cuando Redis devuelve segundos restantes', async () => {
            mockedRedisTtl.mockResolvedValue(120);

            const result = await getCodeTTLSeconds('ada@example.com');

            expect(mockedRedisTtl).toHaveBeenCalledTimes(1);
            expect(mockedRedisTtl).toHaveBeenCalledWith(
                TEMP_PASSWORD_RESET_CODE_KEY('ada@example.com'),
            );
            expect(result).toBe(120);
        });

        it('retorna 0 cuando Redis devuelve TTL igual a 0', async () => {
            mockedRedisTtl.mockResolvedValue(0);

            const result = await getCodeTTLSeconds('ada@example.com');

            expect(result).toBe(0);
        });

        it('retorna null cuando Redis indica que la key no existe', async () => {
            mockedRedisTtl.mockResolvedValue(-2);

            const result = await getCodeTTLSeconds('ada@example.com');

            expect(result).toBeNull();
        });

        it('retorna null cuando Redis indica que la key no tiene expiración', async () => {
            mockedRedisTtl.mockResolvedValue(-1);

            const result = await getCodeTTLSeconds('ada@example.com');

            expect(result).toBeNull();
        });
    });

    describe('syncAttemptsTTL', () => {
        it('sincroniza el TTL de intentos cuando ttlSeconds es mayor a 0', async () => {
            mockedRedisExpire.mockResolvedValue(true);

            await syncAttemptsTTL('ada@example.com', 120);

            expect(mockedRedisExpire).toHaveBeenCalledTimes(1);
            expect(mockedRedisExpire).toHaveBeenCalledWith(
                TEMP_PASSWORD_RESET_ATTEMPTS_KEY('ada@example.com'),
                120,
            );
        });

        it('no sincroniza TTL cuando ttlSeconds es 0', async () => {
            await syncAttemptsTTL('ada@example.com', 0);

            expect(mockedRedisExpire).not.toHaveBeenCalled();
        });

        it('no sincroniza TTL cuando ttlSeconds es negativo', async () => {
            await syncAttemptsTTL('ada@example.com', -1);

            expect(mockedRedisExpire).not.toHaveBeenCalled();
        });
    });
});