import { callbackService } from '../presentation/callback.service';
import { generateToken } from '../../../../../../infrastructure';
import { createFromGoogle, getByEmailGoogle } from '../../shared/data/shared.repository';
import { AUTH_MESSAGES } from '../../../../../../constants';
import type { GoogleOAuthProfile } from '../../../../../../types/passport';
import { USER_STATUS, type User } from '../../../../../../types';

jest.mock('../../../../../../infrastructure', () => ({
    generateToken: jest.fn(),
}));

jest.mock('../../shared/data/shared.repository', () => ({
    getByEmailGoogle: jest.fn(),
    createFromGoogle: jest.fn(),
}));

const mockedGenerateToken = generateToken as jest.MockedFunction<typeof generateToken>;
const mockedGetByEmailGoogle = getByEmailGoogle as jest.MockedFunction<typeof getByEmailGoogle>;
const mockedCreateFromGoogle = createFromGoogle as jest.MockedFunction<typeof createFromGoogle>;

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

function makeGoogleProfile(overrides: Partial<GoogleOAuthProfile> = {}): GoogleOAuthProfile {
    const baseProfile: GoogleOAuthProfile = {
        provider: 'google',
        id: 'google-1',
        displayName: 'Ada Lovelace',
        profileUrl: 'https://profiles.google.com/google-1',
        _raw: '{"sub":"google-sub"}',
        name: {
            givenName: 'Ada',
            familyName: 'Lovelace',
        },
        emails: [{ value: 'ADA@EXAMPLE.COM', verified: true }],
        photos: [{ value: 'https://example.com/google-avatar.png' }],
        _json: {
            iss: 'https://accounts.google.com',
            aud: 'client-id',
            sub: 'google-sub',
            iat: 1,
            exp: 2,
            email: 'ada@example.com',
            given_name: 'Ada',
            family_name: 'Lovelace',
            picture: 'https://example.com/google-avatar.png',
            email_verified: true,
        },
    };

    return {
        ...baseProfile,
        ...overrides,
        profileUrl: overrides.profileUrl ?? baseProfile.profileUrl,
        _raw: overrides._raw ?? baseProfile._raw,
    };
}

describe('callbackService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza error cuando el perfil de Google no contiene email', async () => {
        const profile = makeGoogleProfile({
            emails: [],
            _json: {
                iss: 'https://accounts.google.com',
                aud: 'client-id',
                sub: 'google-sub',
                iat: 1,
                exp: 2,
            },
        });

        await expect(callbackService(profile)).rejects.toThrow(
            AUTH_MESSAGES.GOOGLE_PROFILE_EMAIL_MISSING_ERROR,
        );

        expect(mockedGetByEmailGoogle).not.toHaveBeenCalled();
        expect(mockedCreateFromGoogle).not.toHaveBeenCalled();
        expect(mockedGenerateToken).not.toHaveBeenCalled();
    });

    it('normaliza el email principal, retorna usuario existente y no crea nuevo usuario', async () => {
        const user = makeUser();
        const profile = makeGoogleProfile({
            emails: [{ value: '  ADA@EXAMPLE.COM  ', verified: true }],
            _json: {
                iss: 'https://accounts.google.com',
                aud: 'client-id',
                sub: 'google-sub',
                iat: 1,
                exp: 2,
                email: 'other@example.com',
                given_name: 'Ada',
                family_name: 'Lovelace',
                picture: 'https://example.com/google-avatar.png',
                email_verified: true,
            },
        });

        mockedGetByEmailGoogle.mockResolvedValue(user);
        mockedGenerateToken.mockReturnValue('jwt-token');

        const result = await callbackService(profile);

        expect(mockedGetByEmailGoogle).toHaveBeenCalledTimes(1);
        expect(mockedGetByEmailGoogle).toHaveBeenCalledWith('ada@example.com');
        expect(mockedCreateFromGoogle).not.toHaveBeenCalled();

        expect(mockedGenerateToken).toHaveBeenCalledTimes(1);
        expect(mockedGenerateToken).toHaveBeenCalledWith({
            id: user.id,
            email: user.email,
        });

        expect(result).toEqual({
            user: {
                id: user.id,
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email,
            },
            token: 'jwt-token',
            isNewUser: false,
        });
    });

    it('crea usuario cuando no existe usando datos fallback de _json', async () => {
        const newUser = makeUser({
            id: 'user-2',
            first_name: 'Grace',
            last_name: 'Hopper',
            email: 'grace@example.com',
            profile_image: 'https://example.com/grace.png',
        });

        const profile: GoogleOAuthProfile = {
            provider: 'google',
            id: 'google-2',
            displayName: 'Grace Hopper',
            profileUrl: 'https://profiles.google.com/google-2',
            _raw: '{"sub":"google-sub"}',
            emails: [],
            photos: [],
            _json: {
                iss: 'https://accounts.google.com',
                aud: 'client-id',
                sub: 'google-sub',
                iat: 1,
                exp: 2,
                email: '  GRACE@EXAMPLE.COM  ',
                given_name: 'Grace',
                family_name: 'Hopper',
                picture: 'https://example.com/grace.png',
                email_verified: true,
            },
        };

        mockedGetByEmailGoogle.mockResolvedValue(null);
        mockedCreateFromGoogle.mockResolvedValue(newUser);
        mockedGenerateToken.mockReturnValue('new-user-token');

        const result = await callbackService(profile);

        expect(mockedGetByEmailGoogle).toHaveBeenCalledWith('grace@example.com');
        expect(mockedCreateFromGoogle).toHaveBeenCalledTimes(1);
        expect(mockedCreateFromGoogle).toHaveBeenCalledWith({
            email: 'grace@example.com',
            firstName: 'Grace',
            lastName: 'Hopper',
            profileImage: 'https://example.com/grace.png',
        });

        expect(mockedGenerateToken).toHaveBeenCalledWith({
            id: newUser.id,
            email: newUser.email,
        });

        expect(result).toEqual({
            user: {
                id: newUser.id,
                firstName: newUser.first_name,
                lastName: newUser.last_name,
                email: newUser.email,
            },
            token: 'new-user-token',
            isNewUser: true,
        });
    });

    it('usa strings vacíos cuando Google no entrega nombres ni foto', async () => {
        const newUser = makeUser({
            id: 'user-3',
            first_name: '',
            last_name: '',
            email: 'empty@example.com',
            profile_image: '',
        });

        const profile: GoogleOAuthProfile = {
            provider: 'google',
            id: 'google-3',
            displayName: '',
            profileUrl: 'https://profiles.google.com/google-3',
            _raw: '{"sub":"google-sub"}',
            emails: [{ value: 'empty@example.com', verified: true }],
            photos: [],
            _json: {
                iss: 'https://accounts.google.com',
                aud: 'client-id',
                sub: 'google-sub',
                iat: 1,
                exp: 2,
                email: 'empty@example.com',
                email_verified: true,
            },
        };

        mockedGetByEmailGoogle.mockResolvedValue(null);
        mockedCreateFromGoogle.mockResolvedValue(newUser);
        mockedGenerateToken.mockReturnValue('empty-user-token');

        await callbackService(profile);

        expect(mockedCreateFromGoogle).toHaveBeenCalledWith({
            email: 'empty@example.com',
            firstName: '',
            lastName: '',
            profileImage: '',
        });
    });
});