import bcrypt from 'bcrypt';
import ejs from 'ejs';

import { requestService } from '../presentation/request.service';
import { createTemporaryUser } from '../data/request.repository';
import { getUserByEmail } from '../../../../shared';
import { generateVerificationCode } from '../../../../../../infrastructure';
import { sendEmail } from '../../../../../../utils';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { USER_STATUS, type User } from '../../../../../../types';

jest.mock('bcrypt', () => ({
    __esModule: true,
    default: {
        hash: jest.fn(),
    },
}));

jest.mock('ejs', () => ({
    renderFile: jest.fn(),
}));

jest.mock('../data/request.repository', () => ({
    createTemporaryUser: jest.fn(),
}));

jest.mock('../../../../shared', () => ({
    getUserByEmail: jest.fn(),
}));

jest.mock('../../../../../../infrastructure', () => ({
    generateVerificationCode: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    ...jest.requireActual('../../../../../../utils'),
    sendEmail: jest.fn(),
}));

const mockedHash = bcrypt.hash as unknown as jest.MockedFunction<
    (data: string, salt: number) => Promise<string>
>;

const mockedRenderFile = ejs.renderFile as jest.MockedFunction<typeof ejs.renderFile>;

const mockedCreateTemporaryUser =
    createTemporaryUser as jest.MockedFunction<typeof createTemporaryUser>;

const mockedGetUserByEmail = getUserByEmail as jest.MockedFunction<typeof getUserByEmail>;

const mockedGenerateVerificationCode =
    generateVerificationCode as jest.MockedFunction<typeof generateVerificationCode>;

const mockedSendEmail = sendEmail as jest.MockedFunction<typeof sendEmail>;

const makeUser = (overrides: Partial<User> = {}): User => ({
    id: 'user-1',
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    password: 'hashed-password',
    status: USER_STATUS.ACTIVE,
    creation_timestamp: new Date('2026-01-01T00:00:00.000Z'),
    profile_image: 'https://example.com/avatar.png',
    onboarding_completed: true,
    ...overrides,
});

describe('registration requestService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza 400 cuando el correo ya está en uso', async () => {
        mockedGetUserByEmail.mockResolvedValue(makeUser());

        await expect(
            requestService({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ADA@EXAMPLE.COM',
                password: 'password-123',
                confirm_password: 'password-123',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.EMAIL_ALREADY_IN_USE_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedGetUserByEmail).toHaveBeenCalledTimes(1);
        expect(mockedGetUserByEmail).toHaveBeenCalledWith('ada@example.com');

        expect(mockedHash).not.toHaveBeenCalled();
        expect(mockedGenerateVerificationCode).not.toHaveBeenCalled();
        expect(mockedCreateTemporaryUser).not.toHaveBeenCalled();
        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('crea usuario temporal y envía código de verificación cuando la solicitud es exitosa', async () => {
        mockedGetUserByEmail.mockResolvedValue(null);
        mockedHash.mockResolvedValue('hashed-password');
        mockedGenerateVerificationCode.mockReturnValue('1234');
        mockedCreateTemporaryUser.mockResolvedValue(true);
        mockedRenderFile.mockResolvedValue('<p>1234</p>');

        const result = await requestService({
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ADA@EXAMPLE.COM',
            password: 'password-123',
            confirm_password: 'password-123',
        });

        expect(mockedGetUserByEmail).toHaveBeenCalledTimes(1);
        expect(mockedGetUserByEmail).toHaveBeenCalledWith('ada@example.com');

        expect(mockedHash).toHaveBeenCalledTimes(1);
        expect(mockedHash).toHaveBeenCalledWith('password-123', 10);

        expect(mockedGenerateVerificationCode).toHaveBeenCalledTimes(1);

        expect(mockedCreateTemporaryUser).toHaveBeenCalledTimes(1);
        expect(mockedCreateTemporaryUser).toHaveBeenCalledWith(
            {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
            },
            '1234',
        );

        expect(mockedRenderFile).toHaveBeenCalledTimes(1);
        expect(mockedRenderFile).toHaveBeenCalledWith(
            expect.stringContaining('public/templates/verification_code.ejs'),
            { code: '1234' },
        );

        expect(mockedSendEmail).toHaveBeenCalledTimes(1);
        expect(mockedSendEmail).toHaveBeenCalledWith(
            'ada@example.com',
            'Verifica tu cuenta de Arxatec',
            'Tu código de verificación es: 1234',
            '<p>1234</p>',
        );

        expect(result).toEqual({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });
    });

    it('normaliza email antes de consultar, guardar temporalmente y enviar correo', async () => {
        mockedGetUserByEmail.mockResolvedValue(null);
        mockedHash.mockResolvedValue('hashed-password');
        mockedGenerateVerificationCode.mockReturnValue('4321');
        mockedCreateTemporaryUser.mockResolvedValue(true);
        mockedRenderFile.mockResolvedValue('<p>4321</p>');

        await requestService({
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: '  ADA@EXAMPLE.COM  ',
            password: 'password-123',
            confirm_password: 'password-123',
        });

        expect(mockedGetUserByEmail).toHaveBeenCalledWith('ada@example.com');

        expect(mockedCreateTemporaryUser).toHaveBeenCalledWith(
            expect.objectContaining({
                email: 'ada@example.com',
            }),
            '4321',
        );

        expect(mockedSendEmail).toHaveBeenCalledWith(
            'ada@example.com',
            'Verifica tu cuenta de Arxatec',
            'Tu código de verificación es: 4321',
            '<p>4321</p>',
        );
    });

    it('lanza 400 cuando ya existe un código temporal activo y no envía correo', async () => {
        mockedGetUserByEmail.mockResolvedValue(null);
        mockedHash.mockResolvedValue('hashed-password');
        mockedGenerateVerificationCode.mockReturnValue('1234');
        mockedCreateTemporaryUser.mockResolvedValue(false);

        await expect(
            requestService({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_ALREADY_SENT_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedGetUserByEmail).toHaveBeenCalledWith('ada@example.com');
        expect(mockedHash).toHaveBeenCalledWith('password-123', 10);
        expect(mockedGenerateVerificationCode).toHaveBeenCalledTimes(1);

        expect(mockedCreateTemporaryUser).toHaveBeenCalledWith(
            {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
            },
            '1234',
        );

        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('propaga error cuando bcrypt.hash falla y no crea usuario temporal ni envía correo', async () => {
        mockedGetUserByEmail.mockResolvedValue(null);
        mockedHash.mockRejectedValue(new Error('hash failed'));

        await expect(
            requestService({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            }),
        ).rejects.toThrow('hash failed');

        expect(mockedCreateTemporaryUser).not.toHaveBeenCalled();
        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('propaga error cuando falla el guardado temporal y no envía correo', async () => {
        mockedGetUserByEmail.mockResolvedValue(null);
        mockedHash.mockResolvedValue('hashed-password');
        mockedGenerateVerificationCode.mockReturnValue('1234');
        mockedCreateTemporaryUser.mockRejectedValue(new Error('redis failed'));

        await expect(
            requestService({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            }),
        ).rejects.toThrow('redis failed');

        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('propaga error cuando falla el render del template y no envía correo', async () => {
        mockedGetUserByEmail.mockResolvedValue(null);
        mockedHash.mockResolvedValue('hashed-password');
        mockedGenerateVerificationCode.mockReturnValue('1234');
        mockedCreateTemporaryUser.mockResolvedValue(true);
        mockedRenderFile.mockRejectedValue(new Error('template failed'));

        await expect(
            requestService({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'password-123',
                confirm_password: 'password-123',
            }),
        ).rejects.toThrow('template failed');

        expect(mockedCreateTemporaryUser).toHaveBeenCalledTimes(1);
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });
});