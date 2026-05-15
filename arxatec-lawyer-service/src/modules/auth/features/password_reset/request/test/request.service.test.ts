import ejs from 'ejs';

import { requestService } from '../presentation/request.service';
import { generateVerificationCode } from '../../../../../../infrastructure';
import { sendEmail } from '../../../../../../utils';
import { createTemporaryCode } from '../data/request.repository';
import { getUserByEmail } from '../../../../shared';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { USER_STATUS, type User } from '../../../../../../types';

jest.mock('../../../../../../infrastructure', () => ({
    generateVerificationCode: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    AppError: jest.requireActual('../../../../../../utils').AppError,
    sendEmail: jest.fn(),
}));

jest.mock('../data/request.repository', () => ({
    createTemporaryCode: jest.fn(),
}));

jest.mock('../../../../shared', () => ({
    getUserByEmail: jest.fn(),
}));

jest.mock('ejs', () => ({
    __esModule: true,
    default: {
        renderFile: jest.fn(),
    },
    renderFile: jest.fn(),
}));

const mockedGenerateVerificationCode = generateVerificationCode as jest.MockedFunction<
    typeof generateVerificationCode
>;

const mockedSendEmail = sendEmail as jest.MockedFunction<typeof sendEmail>;

const mockedCreateTemporaryCode = createTemporaryCode as jest.MockedFunction<
    typeof createTemporaryCode
>;

const mockedGetUserByEmail = getUserByEmail as jest.MockedFunction<typeof getUserByEmail>;

const mockedRenderFile = ejs.renderFile as unknown as jest.MockedFunction<
    (path: string, data: { code: string }) => Promise<string>
>;

function makeUser(overrides: Partial<User> = {}): User {
    return {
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
    };
}

describe('requestService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza 404 cuando el usuario no existe', async () => {
        mockedGetUserByEmail.mockResolvedValue(null);

        await expect(
            requestService({
                email: 'ada@example.com',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.USER_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedGetUserByEmail).toHaveBeenCalledTimes(1);
        expect(mockedGetUserByEmail).toHaveBeenCalledWith('ada@example.com');

        expect(mockedGenerateVerificationCode).not.toHaveBeenCalled();
        expect(mockedCreateTemporaryCode).not.toHaveBeenCalled();
        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('genera código, lo guarda y envía correo cuando la solicitud es exitosa', async () => {
        const user = makeUser();

        mockedGetUserByEmail.mockResolvedValue(user);
        mockedGenerateVerificationCode.mockReturnValue('123456');
        mockedCreateTemporaryCode.mockResolvedValue();
        mockedRenderFile.mockResolvedValue('<p>123456</p>');
        mockedSendEmail.mockResolvedValue();

        const result = await requestService({
            email: 'ada@example.com',
        });

        expect(mockedGetUserByEmail).toHaveBeenCalledTimes(1);
        expect(mockedGetUserByEmail).toHaveBeenCalledWith('ada@example.com');

        expect(mockedGenerateVerificationCode).toHaveBeenCalledTimes(1);

        expect(mockedCreateTemporaryCode).toHaveBeenCalledTimes(1);
        expect(mockedCreateTemporaryCode).toHaveBeenCalledWith(
            'ada@example.com',
            '123456',
        );

        expect(mockedRenderFile).toHaveBeenCalledTimes(1);
        expect(mockedRenderFile).toHaveBeenCalledWith(
            expect.stringContaining('public/templates/recovery_code.ejs'),
            {
                code: '123456',
            },
        );

        expect(mockedSendEmail).toHaveBeenCalledTimes(1);
        expect(mockedSendEmail).toHaveBeenCalledWith(
            'ada@example.com',
            'Recuperación de cuenta - Arxatec',
            'Tu código de verificación es: 123456',
            '<p>123456</p>',
        );

        expect(result).toEqual({
            message: AUTH_MESSAGES.CODE_VERIFICATION_SENT_SUCCESSFULLY,
        });
    });

    it('usa el email persistido del usuario para guardar código y enviar correo', async () => {
        const user = makeUser({
            email: 'normalized@example.com',
        });

        mockedGetUserByEmail.mockResolvedValue(user);
        mockedGenerateVerificationCode.mockReturnValue('654321');
        mockedCreateTemporaryCode.mockResolvedValue();
        mockedRenderFile.mockResolvedValue('<p>654321</p>');
        mockedSendEmail.mockResolvedValue();

        await requestService({
            email: 'input@example.com',
        });

        expect(mockedCreateTemporaryCode).toHaveBeenCalledWith(
            'normalized@example.com',
            '654321',
        );

        expect(mockedSendEmail).toHaveBeenCalledWith(
            'normalized@example.com',
            'Recuperación de cuenta - Arxatec',
            'Tu código de verificación es: 654321',
            '<p>654321</p>',
        );
    });

    it('propaga error cuando createTemporaryCode falla y no envía correo', async () => {
        const user = makeUser();

        mockedGetUserByEmail.mockResolvedValue(user);
        mockedGenerateVerificationCode.mockReturnValue('123456');
        mockedCreateTemporaryCode.mockRejectedValue(new Error('redis failed'));

        await expect(
            requestService({
                email: 'ada@example.com',
            }),
        ).rejects.toThrow('redis failed');

        expect(mockedCreateTemporaryCode).toHaveBeenCalledWith(
            'ada@example.com',
            '123456',
        );

        expect(mockedRenderFile).not.toHaveBeenCalled();
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('propaga error cuando el template EJS falla y no envía correo', async () => {
        const user = makeUser();

        mockedGetUserByEmail.mockResolvedValue(user);
        mockedGenerateVerificationCode.mockReturnValue('123456');
        mockedCreateTemporaryCode.mockResolvedValue();
        mockedRenderFile.mockRejectedValue(new Error('template failed'));

        await expect(
            requestService({
                email: 'ada@example.com',
            }),
        ).rejects.toThrow('template failed');

        expect(mockedCreateTemporaryCode).toHaveBeenCalledWith(
            'ada@example.com',
            '123456',
        );

        expect(mockedRenderFile).toHaveBeenCalledTimes(1);
        expect(mockedSendEmail).not.toHaveBeenCalled();
    });

    it('propaga error cuando sendEmail falla', async () => {
        const user = makeUser();

        mockedGetUserByEmail.mockResolvedValue(user);
        mockedGenerateVerificationCode.mockReturnValue('123456');
        mockedCreateTemporaryCode.mockResolvedValue();
        mockedRenderFile.mockResolvedValue('<p>123456</p>');
        mockedSendEmail.mockRejectedValue(new Error('email failed'));

        await expect(
            requestService({
                email: 'ada@example.com',
            }),
        ).rejects.toThrow('email failed');

        expect(mockedSendEmail).toHaveBeenCalledWith(
            'ada@example.com',
            'Recuperación de cuenta - Arxatec',
            'Tu código de verificación es: 123456',
            '<p>123456</p>',
        );
    });
});