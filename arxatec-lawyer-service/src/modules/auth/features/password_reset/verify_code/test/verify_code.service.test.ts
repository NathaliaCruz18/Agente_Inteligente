import { verifyCodeService } from '../presentation/verify_code.service';
import {
    getTemporaryCode,
    removeTemporaryCode,
    incrementAttempts,
    resetAttempts,
    getCodeTTLSeconds,
    syncAttemptsTTL,
} from '../data/verify_code.repository';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('../data/verify_code.repository', () => ({
    getTemporaryCode: jest.fn(),
    removeTemporaryCode: jest.fn(),
    incrementAttempts: jest.fn(),
    resetAttempts: jest.fn(),
    getCodeTTLSeconds: jest.fn(),
    syncAttemptsTTL: jest.fn(),
}));

const mockedGetTemporaryCode = getTemporaryCode as jest.MockedFunction<
    typeof getTemporaryCode
>;

const mockedRemoveTemporaryCode = removeTemporaryCode as jest.MockedFunction<
    typeof removeTemporaryCode
>;

const mockedIncrementAttempts = incrementAttempts as jest.MockedFunction<
    typeof incrementAttempts
>;

const mockedResetAttempts = resetAttempts as jest.MockedFunction<typeof resetAttempts>;

const mockedGetCodeTTLSeconds = getCodeTTLSeconds as jest.MockedFunction<
    typeof getCodeTTLSeconds
>;

const mockedSyncAttemptsTTL = syncAttemptsTTL as jest.MockedFunction<
    typeof syncAttemptsTTL
>;

describe('verifyCodeService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('normaliza email, sincroniza TTL, incrementa intentos, valida código y limpia datos', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(120);
        mockedSyncAttemptsTTL.mockResolvedValue();
        mockedIncrementAttempts.mockResolvedValue(1);
        mockedGetTemporaryCode.mockResolvedValue(
            JSON.stringify({
                email: 'ada@example.com',
                code: '1234',
            }),
        );
        mockedRemoveTemporaryCode.mockResolvedValue();
        mockedResetAttempts.mockResolvedValue();

        const result = await verifyCodeService({
            email: '  ADA@EXAMPLE.COM  ',
            code: '1234',
        });

        expect(mockedGetCodeTTLSeconds).toHaveBeenCalledTimes(1);
        expect(mockedGetCodeTTLSeconds).toHaveBeenCalledWith('ada@example.com');

        expect(mockedSyncAttemptsTTL).toHaveBeenCalledTimes(1);
        expect(mockedSyncAttemptsTTL).toHaveBeenCalledWith('ada@example.com', 120);

        expect(mockedIncrementAttempts).toHaveBeenCalledTimes(1);
        expect(mockedIncrementAttempts).toHaveBeenCalledWith('ada@example.com');

        expect(mockedGetTemporaryCode).toHaveBeenCalledTimes(1);
        expect(mockedGetTemporaryCode).toHaveBeenCalledWith('ada@example.com');

        expect(mockedRemoveTemporaryCode).toHaveBeenCalledTimes(1);
        expect(mockedRemoveTemporaryCode).toHaveBeenCalledWith('ada@example.com');

        expect(mockedResetAttempts).toHaveBeenCalledTimes(1);
        expect(mockedResetAttempts).toHaveBeenCalledWith('ada@example.com');

        expect(result).toEqual({
            message: AUTH_MESSAGES.CODE_VERIFICATION_CORRECT_SUCCESSFULLY,
        });
    });

    it('no sincroniza TTL cuando getCodeTTLSeconds retorna null', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(null);
        mockedIncrementAttempts.mockResolvedValue(1);
        mockedGetTemporaryCode.mockResolvedValue(
            JSON.stringify({
                email: 'ada@example.com',
                code: '1234',
            }),
        );

        await verifyCodeService({
            email: 'ada@example.com',
            code: '1234',
        });

        expect(mockedSyncAttemptsTTL).not.toHaveBeenCalled();
    });

    it('no sincroniza TTL cuando getCodeTTLSeconds retorna 0', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(0);
        mockedIncrementAttempts.mockResolvedValue(1);
        mockedGetTemporaryCode.mockResolvedValue(
            JSON.stringify({
                email: 'ada@example.com',
                code: '1234',
            }),
        );

        await verifyCodeService({
            email: 'ada@example.com',
            code: '1234',
        });

        expect(mockedSyncAttemptsTTL).not.toHaveBeenCalled();
    });

    it('lanza 400, elimina código y resetea intentos cuando supera el máximo permitido', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(120);
        mockedSyncAttemptsTTL.mockResolvedValue();
        mockedIncrementAttempts.mockResolvedValue(6);
        mockedRemoveTemporaryCode.mockResolvedValue();
        mockedResetAttempts.mockResolvedValue();

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.MAX_ATTEMPTS_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedSyncAttemptsTTL).toHaveBeenCalledWith('ada@example.com', 120);
        expect(mockedIncrementAttempts).toHaveBeenCalledWith('ada@example.com');

        expect(mockedRemoveTemporaryCode).toHaveBeenCalledTimes(1);
        expect(mockedRemoveTemporaryCode).toHaveBeenCalledWith('ada@example.com');

        expect(mockedResetAttempts).toHaveBeenCalledTimes(1);
        expect(mockedResetAttempts).toHaveBeenCalledWith('ada@example.com');

        expect(mockedGetTemporaryCode).not.toHaveBeenCalled();
    });

    it('lanza 400 cuando no existe código temporal', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(null);
        mockedIncrementAttempts.mockResolvedValue(1);
        mockedGetTemporaryCode.mockResolvedValue(null);

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_EXPIRED_OR_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryCode).not.toHaveBeenCalled();
        expect(mockedResetAttempts).not.toHaveBeenCalled();
    });

    it('lanza 400 y limpia datos cuando el código almacenado no es JSON válido', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(null);
        mockedIncrementAttempts.mockResolvedValue(1);
        mockedGetTemporaryCode.mockResolvedValue('no-es-json');
        mockedRemoveTemporaryCode.mockResolvedValue();
        mockedResetAttempts.mockResolvedValue();

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryCode).toHaveBeenCalledTimes(1);
        expect(mockedRemoveTemporaryCode).toHaveBeenCalledWith('ada@example.com');

        expect(mockedResetAttempts).toHaveBeenCalledTimes(1);
        expect(mockedResetAttempts).toHaveBeenCalledWith('ada@example.com');
    });

    it('lanza 400 cuando el código no coincide y no limpia el código temporal', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(null);
        mockedIncrementAttempts.mockResolvedValue(1);
        mockedGetTemporaryCode.mockResolvedValue(
            JSON.stringify({
                email: 'ada@example.com',
                code: '9999',
            }),
        );

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryCode).not.toHaveBeenCalled();
        expect(mockedResetAttempts).not.toHaveBeenCalled();
    });

    it('lanza 400 cuando el payload parseado no contiene code', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(null);
        mockedIncrementAttempts.mockResolvedValue(1);
        mockedGetTemporaryCode.mockResolvedValue(
            JSON.stringify({
                email: 'ada@example.com',
            }),
        );

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryCode).not.toHaveBeenCalled();
        expect(mockedResetAttempts).not.toHaveBeenCalled();
    });

    it('acepta el código aunque el email del payload almacenado no coincida con el email solicitado', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(null);
        mockedIncrementAttempts.mockResolvedValue(1);
        mockedGetTemporaryCode.mockResolvedValue(
            JSON.stringify({
                email: 'other@example.com',
                code: '1234',
            }),
        );

        const result = await verifyCodeService({
            email: 'ADA@EXAMPLE.COM',
            code: '1234',
        });

        expect(result).toEqual({
            message: AUTH_MESSAGES.CODE_VERIFICATION_CORRECT_SUCCESSFULLY,
        });
    });

    it('propaga error cuando getCodeTTLSeconds falla', async () => {
        mockedGetCodeTTLSeconds.mockRejectedValue(new Error('ttl failed'));

        await expect(
            verifyCodeService({
                email: 'ada@example.com',
                code: '1234',
            }),
        ).rejects.toThrow('ttl failed');

        expect(mockedIncrementAttempts).not.toHaveBeenCalled();
        expect(mockedGetTemporaryCode).not.toHaveBeenCalled();
    });

    it('propaga error cuando incrementAttempts falla', async () => {
        mockedGetCodeTTLSeconds.mockResolvedValue(null);
        mockedIncrementAttempts.mockRejectedValue(new Error('increment failed'));

        await expect(
            verifyCodeService({
                email: 'ada@example.com',
                code: '1234',
            }),
        ).rejects.toThrow('increment failed');

        expect(mockedGetTemporaryCode).not.toHaveBeenCalled();
    });
});