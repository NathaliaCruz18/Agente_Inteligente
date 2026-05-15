import ejs from 'ejs';

import { resendService } from '../presentation/resend.service';
import { getTemporaryUser, createTemporaryCode } from '../data/resend.repository';
import { generateVerificationCode } from '../../../../../../infrastructure';
import { sendEmail } from '../../../../../../utils';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

jest.mock('ejs', () => ({
    renderFile: jest.fn(),
}));

jest.mock('../data/resend.repository', () => ({
    getTemporaryUser: jest.fn(),
    createTemporaryCode: jest.fn(),
}));

jest.mock('../../../../../../infrastructure', () => ({
    generateVerificationCode: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    ...jest.requireActual('../../../../../../utils'),
    sendEmail: jest.fn(),
}));

const mockedGetTemporaryUser = getTemporaryUser as jest.MockedFunction<typeof getTemporaryUser>;

const mockedCreateTemporaryCode =
    createTemporaryCode as jest.MockedFunction<typeof createTemporaryCode>;

const mockedGenerateVerificationCode =
    generateVerificationCode as jest.MockedFunction<typeof generateVerificationCode>;

const mockedRenderFile = ejs.renderFile as jest.MockedFunction<typeof ejs.renderFile>;

const mockedSendEmail = sendEmail as jest.MockedFunction<typeof sendEmail>;

const temporaryUserPayload = JSON.stringify({
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    password: 'hashed-password',
});

describe('registration resendService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza 404 cuando no existe usuario temporal', async () => {
        mockedGetTemporaryUser.mockResolvedValue(null);

        await expect(
            resendService({
                email: 'ADA@EXAMPLE.COM',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.USER_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedGetTemporaryUser).toHaveBeenCalledTimes(1);
        expect(mockedGetTemporaryUser).toHaveBeenCalledWith('ada@example.com');

        expect(mockedGenerateVerificationCode).not.toHaveBeenCalled();
        expect(mockedCreateTemporaryCode).not.toHaveBeenCalled();
        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('lanza 400 cuando el payload temporal no es JSON válido', async () => {
        mockedGetTemporaryUser.mockResolvedValue('esto-no-es-json');

        await expect(
            resendService({
                email: 'ADA@EXAMPLE.COM',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_DATA_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedGetTemporaryUser).toHaveBeenCalledWith('ada@example.com');

        expect(mockedGenerateVerificationCode).not.toHaveBeenCalled();
        expect(mockedCreateTemporaryCode).not.toHaveBeenCalled();
        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('lanza 400 cuando el payload temporal no contiene email', async () => {
        mockedGetTemporaryUser.mockResolvedValue(
            JSON.stringify({
                first_name: 'Ada',
                last_name: 'Lovelace',
                password: 'hashed-password',
            }),
        );

        await expect(
            resendService({
                email: 'ADA@EXAMPLE.COM',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_DATA_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedGenerateVerificationCode).not.toHaveBeenCalled();
        expect(mockedCreateTemporaryCode).not.toHaveBeenCalled();
        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('lanza 400 cuando el email del payload temporal no coincide', async () => {
        mockedGetTemporaryUser.mockResolvedValue(
            JSON.stringify({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'otro@example.com',
                password: 'hashed-password',
            }),
        );

        await expect(
            resendService({
                email: 'ADA@EXAMPLE.COM',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_DATA_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedGenerateVerificationCode).not.toHaveBeenCalled();
        expect(mockedCreateTemporaryCode).not.toHaveBeenCalled();
        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('acepta payload temporal cuyo email coincide después de trim y lowercase', async () => {
        mockedGetTemporaryUser.mockResolvedValue(
            JSON.stringify({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: '  ADA@EXAMPLE.COM  ',
                password: 'hashed-password',
            }),
        );

        mockedGenerateVerificationCode.mockReturnValue('1234');
        mockedCreateTemporaryCode.mockResolvedValue();
        mockedRenderFile.mockResolvedValue('<p>1234</p>');

        const result = await resendService({
            email: 'ada@example.com',
        });

        expect(mockedCreateTemporaryCode).toHaveBeenCalledWith('ada@example.com', '1234');
        expect(mockedSendEmail).toHaveBeenCalledWith(
            'ada@example.com',
            'Verificación de cuenta - Arxatec',
            'Tu código de verificación es: 1234',
            '<p>1234</p>',
        );

        expect(result).toEqual({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });
    });

    it('genera nuevo código, lo guarda y envía correo cuando el reenvío es exitoso', async () => {
        mockedGetTemporaryUser.mockResolvedValue(temporaryUserPayload);
        mockedGenerateVerificationCode.mockReturnValue('1234');
        mockedCreateTemporaryCode.mockResolvedValue();
        mockedRenderFile.mockResolvedValue('<p>1234</p>');

        const result = await resendService({
            email: 'ADA@EXAMPLE.COM',
        });

        expect(mockedGetTemporaryUser).toHaveBeenCalledTimes(1);
        expect(mockedGetTemporaryUser).toHaveBeenCalledWith('ada@example.com');

        expect(mockedGenerateVerificationCode).toHaveBeenCalledTimes(1);

        expect(mockedCreateTemporaryCode).toHaveBeenCalledTimes(1);
        expect(mockedCreateTemporaryCode).toHaveBeenCalledWith('ada@example.com', '1234');

        expect(mockedRenderFile).toHaveBeenCalledTimes(1);
        expect(mockedRenderFile).toHaveBeenCalledWith(
            expect.stringContaining('public/templates/verification_code.ejs'),
            { code: '1234' },
        );

        expect(mockedSendEmail).toHaveBeenCalledTimes(1);
        expect(mockedSendEmail).toHaveBeenCalledWith(
            'ada@example.com',
            'Verificación de cuenta - Arxatec',
            'Tu código de verificación es: 1234',
            '<p>1234</p>',
        );

        expect(result).toEqual({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });
    });

    it('propaga error cuando falla createTemporaryCode y no renderiza ni envía correo', async () => {
        mockedGetTemporaryUser.mockResolvedValue(temporaryUserPayload);
        mockedGenerateVerificationCode.mockReturnValue('1234');
        mockedCreateTemporaryCode.mockRejectedValue(new Error('redis failed'));

        await expect(
            resendService({
                email: 'ada@example.com',
            }),
        ).rejects.toThrow('redis failed');

        expect(mockedCreateTemporaryCode).toHaveBeenCalledWith('ada@example.com', '1234');
        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('propaga error cuando falla el render del template y no envía correo', async () => {
        mockedGetTemporaryUser.mockResolvedValue(temporaryUserPayload);
        mockedGenerateVerificationCode.mockReturnValue('1234');
        mockedCreateTemporaryCode.mockResolvedValue();
        mockedRenderFile.mockRejectedValue(new Error('template failed'));

        await expect(
            resendService({
                email: 'ada@example.com',
            }),
        ).rejects.toThrow('template failed');

        expect(mockedCreateTemporaryCode).toHaveBeenCalledWith('ada@example.com', '1234');
        expect(mockedRenderFile).toHaveBeenCalledTimes(1);
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('propaga error cuando falla sendEmail', async () => {
        mockedGetTemporaryUser.mockResolvedValue(temporaryUserPayload);
        mockedGenerateVerificationCode.mockReturnValue('1234');
        mockedCreateTemporaryCode.mockResolvedValue();
        mockedRenderFile.mockResolvedValue('<p>1234</p>');
        mockedSendEmail.mockRejectedValue(new Error('email failed'));

        await expect(
            resendService({
                email: 'ada@example.com',
            }),
        ).rejects.toThrow('email failed');

        expect(mockedCreateTemporaryCode).toHaveBeenCalledWith('ada@example.com', '1234');
        expect(mockedRenderFile).toHaveBeenCalledTimes(1);
        expect(mockedSendEmail).toHaveBeenCalledTimes(1);
    });
});