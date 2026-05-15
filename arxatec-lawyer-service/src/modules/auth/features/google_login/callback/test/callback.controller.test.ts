import type { NextFunction, Request, Response } from 'express';

import passport from '../../../../../../config/passport';
import { logger } from '../../../../../../config';
import { ENDPOINT } from '../../../../../../constants';
import type { GoogleOAuthProfile } from '../../../../../../types/passport';
import { callbackController } from '../presentation/callback.controller';
import { callbackService } from '../presentation/callback.service';

jest.mock('../../../../../../config/passport', () => ({
    __esModule: true,
    default: {
        authenticate: jest.fn(),
    },
}));

jest.mock('../presentation/callback.service', () => ({
    callbackService: jest.fn(),
}));

jest.mock('../../../../../../config', () => ({
    logger: {
        error: jest.fn(),
    },
}));

const mockedAuthenticate = passport.authenticate as jest.MockedFunction<
    typeof passport.authenticate
>;

const mockedCallbackService = callbackService as jest.MockedFunction<typeof callbackService>;

const mockedLoggerError = logger.error as jest.MockedFunction<typeof logger.error>;

type GoogleAuthenticateCallback = (
    err: Error | null,
    profile: GoogleOAuthProfile | false,
) => Promise<Response | void>;

function createMockRequest(): Request {
    return {
        path: '/auth/google/callback',
    } as Request;
}

function createMockResponse(): Response {
    const res = {} as Response;
    res.redirect = jest.fn().mockReturnValue(res);
    res.cookie = jest.fn().mockReturnValue(res);
    return res;
}

function createNextFunction(): NextFunction {
    return jest.fn();
}

function makeGoogleProfile(): GoogleOAuthProfile {
    return {
        provider: 'google',
        id: 'google-1',
        displayName: 'Ada Lovelace',
        profileUrl: 'https://profiles.google.com/google-1',
        _raw: '{"sub":"google-sub","email":"ada@example.com"}',
        name: {
            givenName: 'Ada',
            familyName: 'Lovelace',
        },
        emails: [{ value: 'ada@example.com', verified: true }],
        photos: [{ value: 'https://example.com/avatar.png' }],
        _json: {
            iss: 'https://accounts.google.com',
            aud: 'client-id',
            sub: 'google-sub',
            iat: 1,
            exp: 2,
            email: 'ada@example.com',
            given_name: 'Ada',
            family_name: 'Lovelace',
            picture: 'https://example.com/avatar.png',
            email_verified: true,
        },
    };
}

function mockPassportAuthenticate(
    callbackHandler: (callback: GoogleAuthenticateCallback) => void,
): void {
    mockedAuthenticate.mockImplementation((_strategy, _options, callback) => {
        return (req: Request, res: Response, next: NextFunction): void => {
            void req;
            void res;
            void next;

            callbackHandler(callback as GoogleAuthenticateCallback);
        };
    });
}

describe('callbackController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('redirige con OAuthFailed cuando Passport retorna error', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const next = createNextFunction();

        mockPassportAuthenticate((callback) => {
            void callback(new Error('oauth failed'), false);
        });

        await callbackController(req, res, next);

        expect(mockedAuthenticate).toHaveBeenCalledWith(
            'google',
            { session: false },
            expect.any(Function),
        );

        expect(mockedCallbackService).not.toHaveBeenCalled();
        expect(res.redirect).toHaveBeenCalledWith(
            `${ENDPOINT.AUTH_GOOGLE_CALLBACK}?error=OAuthFailed`,
        );
    });

    it('setea cookie auth_token y redirige cuando Google callback es exitoso', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const next = createNextFunction();
        const profile = makeGoogleProfile();

        mockedCallbackService.mockResolvedValue({
            user: {
                id: 'user-1',
                firstName: 'Ada',
                lastName: 'Lovelace',
                email: 'ada@example.com',
            },
            token: 'jwt-token',
            isNewUser: false,
        });

        mockPassportAuthenticate((callback) => {
            void callback(null, profile);
        });

        await callbackController(req, res, next);

        expect(mockedCallbackService).toHaveBeenCalledTimes(1);
        expect(mockedCallbackService).toHaveBeenCalledWith(profile);

        expect(res.cookie).toHaveBeenCalledWith('auth_token', 'jwt-token', {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
        });

        expect(res.redirect).toHaveBeenCalledWith(ENDPOINT.AUTH_GOOGLE_CALLBACK);
    });

    it('loguea error y redirige con AuthenticationFailed cuando callbackService falla', async () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const next = createNextFunction();
        const profile = makeGoogleProfile();
        const error = new Error('service failed');

        mockedCallbackService.mockRejectedValue(error);

        mockPassportAuthenticate((callback) => {
            void callback(null, profile);
        });

        await callbackController(req, res, next);

        expect(mockedCallbackService).toHaveBeenCalledWith(profile);
        expect(mockedLoggerError).toHaveBeenCalledWith(error, 'Google callback error:');
        expect(res.cookie).not.toHaveBeenCalled();
        expect(res.redirect).toHaveBeenCalledWith(
            `${ENDPOINT.AUTH_GOOGLE_CALLBACK}?error=AuthenticationFailed`,
        );
    });
});