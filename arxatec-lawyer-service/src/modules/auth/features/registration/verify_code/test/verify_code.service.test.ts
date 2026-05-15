import { verifyCodeService } from '../presentation/verify_code.service';
import {
    createUser,
    getTemporaryCode,
    getTemporaryUser,
    removeTemporaryUser,
} from '../data/verify_code.repository';
import { AUTH_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { USER_STATUS, type User } from '../../../../../../types';

jest.mock('../data/verify_code.repository', () => ({
    createUser: jest.fn(),
    getTemporaryCode: jest.fn(),
    getTemporaryUser: jest.fn(),
    removeTemporaryUser: jest.fn(),
}));

const mockedCreateUser = createUser as jest.MockedFunction<typeof createUser>;
const mockedGetTemporaryCode = getTemporaryCode as jest.MockedFunction<typeof getTemporaryCode>;
const mockedGetTemporaryUser = getTemporaryUser as jest.MockedFunction<typeof getTemporaryUser>;

const mockedRemoveTemporaryUser =
    removeTemporaryUser as jest.MockedFunction<typeof removeTemporaryUser>;

const makeCreatedUser = (overrides: Partial<User> = {}): User => ({
    id: 'user-1',
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    password: 'hashed-password',
    status: USER_STATUS.ACTIVE,
    creation_timestamp: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
});

const validCodePayload = JSON.stringify({
    email: 'ada@example.com',
    code: '1234',
});

const validUserPayload = JSON.stringify({
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    password: 'hashed-password',
});

describe('registration verifyCodeService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza 400 cuando no existe código temporal', async () => {
        mockedGetTemporaryCode.mockResolvedValue(null);
        mockedGetTemporaryUser.mockResolvedValue(validUserPayload);

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_EXPIRED_OR_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedGetTemporaryCode).toHaveBeenCalledWith('ada@example.com');
        expect(mockedGetTemporaryUser).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateUser).not.toHaveBeenCalled();
        expect(mockedRemoveTemporaryUser).not.toHaveBeenCalled();
    });

    it('lanza 400 cuando no existe usuario temporal', async () => {
        mockedGetTemporaryCode.mockResolvedValue(validCodePayload);
        mockedGetTemporaryUser.mockResolvedValue(null);

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_EXPIRED_OR_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedCreateUser).not.toHaveBeenCalled();
        expect(mockedRemoveTemporaryUser).not.toHaveBeenCalled();
    });

    it('lanza 400 y limpia datos temporales cuando el código almacenado no es JSON válido', async () => {
        mockedGetTemporaryCode.mockResolvedValue('no-es-json');
        mockedGetTemporaryUser.mockResolvedValue(validUserPayload);

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryUser).toHaveBeenCalledTimes(1);
        expect(mockedRemoveTemporaryUser).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it('lanza 400 y limpia datos temporales cuando el usuario almacenado no es JSON válido', async () => {
        mockedGetTemporaryCode.mockResolvedValue(validCodePayload);
        mockedGetTemporaryUser.mockResolvedValue('no-es-json');

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryUser).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it('lanza 401 cuando el código no coincide y no limpia datos temporales', async () => {
        mockedGetTemporaryCode.mockResolvedValue(
            JSON.stringify({
                email: 'ada@example.com',
                code: '9999',
            }),
        );
        mockedGetTemporaryUser.mockResolvedValue(validUserPayload);

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_INVALID_ERROR,
            statusCode: HttpStatusCodes.UNAUTHORIZED.code,
        });

        expect(mockedRemoveTemporaryUser).not.toHaveBeenCalled();
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it('lanza 401 cuando el email del código temporal no coincide', async () => {
        mockedGetTemporaryCode.mockResolvedValue(
            JSON.stringify({
                email: 'otro@example.com',
                code: '1234',
            }),
        );
        mockedGetTemporaryUser.mockResolvedValue(validUserPayload);

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_INVALID_ERROR,
            statusCode: HttpStatusCodes.UNAUTHORIZED.code,
        });

        expect(mockedRemoveTemporaryUser).not.toHaveBeenCalled();
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it('lanza 400 y limpia datos temporales cuando el email del usuario temporal no coincide', async () => {
        mockedGetTemporaryCode.mockResolvedValue(validCodePayload);
        mockedGetTemporaryUser.mockResolvedValue(
            JSON.stringify({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'otro@example.com',
                password: 'hashed-password',
            }),
        );

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_DATA_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryUser).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it('lanza 400 y limpia datos temporales cuando falta first_name', async () => {
        mockedGetTemporaryCode.mockResolvedValue(validCodePayload);
        mockedGetTemporaryUser.mockResolvedValue(
            JSON.stringify({
                last_name: 'Lovelace',
                email: 'ada@example.com',
                password: 'hashed-password',
            }),
        );

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_DATA_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryUser).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it('lanza 400 y limpia datos temporales cuando falta last_name', async () => {
        mockedGetTemporaryCode.mockResolvedValue(validCodePayload);
        mockedGetTemporaryUser.mockResolvedValue(
            JSON.stringify({
                first_name: 'Ada',
                email: 'ada@example.com',
                password: 'hashed-password',
            }),
        );

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_DATA_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryUser).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it('lanza 400 y limpia datos temporales cuando falta password', async () => {
        mockedGetTemporaryCode.mockResolvedValue(validCodePayload);
        mockedGetTemporaryUser.mockResolvedValue(
            JSON.stringify({
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
            }),
        );

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.CODE_DATA_INVALID_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRemoveTemporaryUser).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it('lanza 409 cuando createUser falla por correo duplicado', async () => {
        mockedGetTemporaryCode.mockResolvedValue(validCodePayload);
        mockedGetTemporaryUser.mockResolvedValue(validUserPayload);
        mockedCreateUser.mockRejectedValue({ code: 'P2002' });

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toMatchObject({
            message: AUTH_MESSAGES.EMAIL_ALREADY_IN_USE_ERROR,
            statusCode: HttpStatusCodes.CONFLICT.code,
        });

        expect(mockedCreateUser).toHaveBeenCalledTimes(1);
        expect(mockedCreateUser).toHaveBeenCalledWith({
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            password: 'hashed-password',
        });

        expect(mockedRemoveTemporaryUser).not.toHaveBeenCalled();
    });

    it('propaga errores desconocidos de createUser y no elimina datos temporales', async () => {
        mockedGetTemporaryCode.mockResolvedValue(validCodePayload);
        mockedGetTemporaryUser.mockResolvedValue(validUserPayload);
        mockedCreateUser.mockRejectedValue(new Error('database failed'));

        await expect(
            verifyCodeService({
                email: 'ADA@EXAMPLE.COM',
                code: '1234',
            }),
        ).rejects.toThrow('database failed');

        expect(mockedRemoveTemporaryUser).not.toHaveBeenCalled();
    });

    it('crea usuario y elimina datos temporales cuando la verificación es exitosa', async () => {
        mockedGetTemporaryCode.mockResolvedValue(validCodePayload);
        mockedGetTemporaryUser.mockResolvedValue(validUserPayload);
        mockedCreateUser.mockResolvedValue(makeCreatedUser());

        const result = await verifyCodeService({
            email: 'ADA@EXAMPLE.COM',
            code: '1234',
        });

        expect(mockedGetTemporaryCode).toHaveBeenCalledWith('ada@example.com');
        expect(mockedGetTemporaryUser).toHaveBeenCalledWith('ada@example.com');

        expect(mockedCreateUser).toHaveBeenCalledTimes(1);
        expect(mockedCreateUser).toHaveBeenCalledWith({
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.com',
            password: 'hashed-password',
        });

        expect(mockedRemoveTemporaryUser).toHaveBeenCalledTimes(1);
        expect(mockedRemoveTemporaryUser).toHaveBeenCalledWith('ada@example.com');

        expect(result).toEqual({
            message: AUTH_MESSAGES.USER_VERIFIED_AND_REGISTERED_SUCCESSFULLY,
        });
    });
});