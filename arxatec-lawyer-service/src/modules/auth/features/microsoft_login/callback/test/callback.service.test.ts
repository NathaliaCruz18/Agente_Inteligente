import { callbackService } from '../presentation/callback.service';
import { generateToken } from '../../../../../../infrastructure';
import {
    createFromMicrosoft,
    getByEmailMicrosoft,
} from '../../shared/data/shared.repository';
import { AUTH_MESSAGES } from '../../../../../../constants';
import type { MicrosoftOAuthProfile } from '../../../../../../types/passport';
import { USER_STATUS, type User } from '../../../../../../types';

jest.mock('../../../../../../infrastructure', () => ({
    generateToken: jest.fn(),
}));

jest.mock('../../shared/data/shared.repository', () => ({
    createFromMicrosoft: jest.fn(),
    getByEmailMicrosoft: jest.fn(),
}));

const mockedGenerateToken = generateToken as jest.MockedFunction<typeof generateToken>;
const mockedCreateFromMicrosoft = createFromMicrosoft as jest.MockedFunction<
    typeof createFromMicrosoft
>;
const mockedGetByEmailMicrosoft = getByEmailMicrosoft as jest.MockedFunction<
    typeof getByEmailMicrosoft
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
        profile_image: undefined,
        onboarding_completed: false,
        ...overrides,
    };
}

function makeProfile(overrides: Partial<MicrosoftOAuthProfile> = {}): MicrosoftOAuthProfile {
    const baseProfile: MicrosoftOAuthProfile = {
        id: 'ms-profile-1',
        displayName: 'Ada Lovelace',
        provider: 'microsoft',
        emails: [{ value: 'ADA@EXAMPLE.COM' }],
        name: {
            givenName: 'Ada',
            familyName: 'Lovelace',
        },
        userPrincipalName: 'ada@example.com',
        _json: {
            mail: 'ada@example.com',
            userPrincipalName: 'ada@example.com',
            givenName: 'Ada',
            surname: 'Lovelace',
        },
    };

    return {
        ...baseProfile,
        ...overrides,
        _json: overrides._json ?? baseProfile._json,
    };
}

describe('callbackService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza error cuando no puede resolver el correo del perfil', async () => {
        const profile = makeProfile({
            emails: [],
            userPrincipalName: '',
            _json: {},
        });

        await expect(callbackService(profile)).rejects.toThrow(
            AUTH_MESSAGES.MICROSOFT_PROFILE_EMAIL_MISSING_ERROR,
        );

        expect(mockedGetByEmailMicrosoft).not.toHaveBeenCalled();
        expect(mockedCreateFromMicrosoft).not.toHaveBeenCalled();
        expect(mockedGenerateToken).not.toHaveBeenCalled();
    });

    it('usa el correo de profile.emails, retorna usuario existente y no crea nuevo usuario', async () => {
        const profile = makeProfile({
            emails: [{ value: '  ADA@EXAMPLE.COM  ' }],
            _json: {
                mail: 'other@example.com',
                userPrincipalName: 'other@example.com',
                givenName: 'Ada',
                surname: 'Lovelace',
            },
        });

        const existingUser = makeUser();

        mockedGetByEmailMicrosoft.mockResolvedValue(existingUser);
        mockedGenerateToken.mockReturnValue('jwt-token');

        const result = await callbackService(profile);

        expect(mockedGetByEmailMicrosoft).toHaveBeenCalledTimes(1);
        expect(mockedGetByEmailMicrosoft).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateFromMicrosoft).not.toHaveBeenCalled();

        expect(mockedGenerateToken).toHaveBeenCalledTimes(1);
        expect(mockedGenerateToken).toHaveBeenCalledWith({
            id: existingUser.id,
            email: existingUser.email,
        });

        expect(result).toEqual({
            user: {
                id: existingUser.id,
                firstName: existingUser.first_name,
                lastName: existingUser.last_name,
                email: existingUser.email,
            },
            token: 'jwt-token',
            isNewUser: false,
        });
    });

    it('crea usuario cuando no existe y retorna isNewUser en true', async () => {
        const profile = makeProfile();
        const createdUser = makeUser({
            id: 'user-2',
        });

        mockedGetByEmailMicrosoft.mockResolvedValue(null);
        mockedCreateFromMicrosoft.mockResolvedValue(createdUser);
        mockedGenerateToken.mockReturnValue('jwt-token');

        const result = await callbackService(profile);

        expect(mockedGetByEmailMicrosoft).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateFromMicrosoft).toHaveBeenCalledTimes(1);
        expect(mockedCreateFromMicrosoft).toHaveBeenCalledWith({
            email: 'ada@example.com',
            firstName: 'Ada',
            lastName: 'Lovelace',
            profileImage: '',
        });

        expect(mockedGenerateToken).toHaveBeenCalledWith({
            id: createdUser.id,
            email: createdUser.email,
        });

        expect(result).toEqual({
            user: {
                id: createdUser.id,
                firstName: createdUser.first_name,
                lastName: createdUser.last_name,
                email: createdUser.email,
            },
            token: 'jwt-token',
            isNewUser: true,
        });
    });

    it('usa _json.mail cuando emails no contiene correo', async () => {
        const profile = makeProfile({
            emails: [],
            name: undefined,
            _json: {
                mail: '  MAIL@EXAMPLE.COM  ',
                givenName: 'Grace',
                surname: 'Hopper',
            },
        });

        const existingUser = makeUser({
            email: 'mail@example.com',
            first_name: 'Grace',
            last_name: 'Hopper',
        });

        mockedGetByEmailMicrosoft.mockResolvedValue(existingUser);
        mockedGenerateToken.mockReturnValue('jwt-token');

        await callbackService(profile);

        expect(mockedGetByEmailMicrosoft).toHaveBeenCalledWith('mail@example.com');
    });

    it('usa userPrincipalName del perfil cuando no hay emails ni _json.mail', async () => {
        const profile = makeProfile({
            emails: [],
            userPrincipalName: '  UPN@EXAMPLE.COM  ',
            _json: {},
        });

        const existingUser = makeUser({
            email: 'upn@example.com',
        });

        mockedGetByEmailMicrosoft.mockResolvedValue(existingUser);
        mockedGenerateToken.mockReturnValue('jwt-token');

        await callbackService(profile);

        expect(mockedGetByEmailMicrosoft).toHaveBeenCalledWith('upn@example.com');
    });

    it('usa _json.userPrincipalName cuando no hay emails, mail ni userPrincipalName directo', async () => {
        const profile = makeProfile({
            emails: [],
            userPrincipalName: '',
            _json: {
                userPrincipalName: 'JSON_UPN@EXAMPLE.COM',
            },
        });

        const existingUser = makeUser({
            email: 'json_upn@example.com',
        });

        mockedGetByEmailMicrosoft.mockResolvedValue(existingUser);
        mockedGenerateToken.mockReturnValue('jwt-token');

        await callbackService(profile);

        expect(mockedGetByEmailMicrosoft).toHaveBeenCalledWith('json_upn@example.com');
    });

    it('usa strings vacíos cuando Microsoft no entrega nombres', async () => {
        const profile = makeProfile({
            emails: [{ value: 'empty@example.com' }],
            name: undefined,
            _json: {
                mail: 'empty@example.com',
            },
        });

        const createdUser = makeUser({
            id: 'user-3',
            first_name: '',
            last_name: '',
            email: 'empty@example.com',
        });

        mockedGetByEmailMicrosoft.mockResolvedValue(null);
        mockedCreateFromMicrosoft.mockResolvedValue(createdUser);
        mockedGenerateToken.mockReturnValue('jwt-token');

        await callbackService(profile);

        expect(mockedCreateFromMicrosoft).toHaveBeenCalledWith({
            email: 'empty@example.com',
            firstName: '',
            lastName: '',
            profileImage: '',
        });
    });
});