import { NextFunction, Request, Response } from 'express';
import passport from '../../../../../../config/passport';
import { callbackController } from '../presentation/callback.controller';
import { callbackService } from '../presentation/callback.service';
import { logger } from '../../../../../../config';
import { ENDPOINT } from '../../../../../../constants';
import type { MicrosoftOAuthProfile } from '../../../../../../types/passport';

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

type MicrosoftPassportCallback = (
    err: Error | null,
    profile: MicrosoftOAuthProfile | false,
    info?: object,
) => void;

type PassportAuthenticateImplementation = (
    strategy: string | string[],
    options: object,
    callback?: MicrosoftPassportCallback,
) => (req: Request, res: Response, next: NextFunction) => void;

const mockedPassportAuthenticate = passport.authenticate as unknown as jest.MockedFunction<
    PassportAuthenticateImplementation
>;

const mockedCallbackService = callbackService as jest.MockedFunction<typeof callbackService>;
const mockedLoggerError = logger.error as jest.MockedFunction<typeof logger.error>;

function makeProfile(overrides: Partial<MicrosoftOAuthProfile> = {}): MicrosoftOAuthProfile {
    const baseProfile: MicrosoftOAuthProfile = {
        id: 'ms-profile-1',
        displayName: 'Ada Lovelace',
        provider: 'microsoft',
        emails: [{ value: 'ada@example.com' }],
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

function createMockResponse(): Response {
    const res = {} as Response;
    res.redirect = jest.fn().mockReturnValue(res);
    res.cookie = jest.fn().mockReturnValue(res);
    return res;
}

function mockPassportAuthenticateResult(
    err: Error | null,
    profile: MicrosoftOAuthProfile | false,
): void {
    mockedPassportAuthenticate.mockImplementation(
        (_strategy, _options, callback) =>
            (_req: Request, _res: Response, _next: NextFunction) => {
                if (!callback) {
                    throw new Error('Passport callback was not provided');
                }

                callback(err, profile, {});
            },
    );
}

describe('callbackController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('redirige con OAuthFailed cuando passport retorna error', async () => {
        const req = {} as Request;
        const res = createMockResponse();
        const next = jest.fn() as NextFunction;

        mockPassportAuthenticateResult(new Error('oauth error'), false);

        await callbackController(req, res, next);

        expect(res.redirect).toHaveBeenCalledWith(
            `${ENDPOINT.AUTH_MICROSOFT_CALLBACK}?error=OAuthFailed`,
        );
        expect(mockedCallbackService).not.toHaveBeenCalled();
    });

    it('redirige con OAuthFailed cuando passport no devuelve profile', async () => {
        const req = {} as Request;
        const res = createMockResponse();
        const next = jest.fn() as NextFunction;

        mockPassportAuthenticateResult(null, false);

        await callbackController(req, res, next);

        expect(res.redirect).toHaveBeenCalledWith(
            `${ENDPOINT.AUTH_MICROSOFT_CALLBACK}?error=OAuthFailed`,
        );
        expect(mockedCallbackService).not.toHaveBeenCalled();
    });

    it('setea cookie y redirige cuando la autenticación es exitosa', async () => {
        const req = {} as Request;
        const res = createMockResponse();
        const next = jest.fn() as NextFunction;
        const profile = makeProfile();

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

        mockPassportAuthenticateResult(null, profile);

        await callbackController(req, res, next);

        expect(mockedCallbackService).toHaveBeenCalledWith(profile);
        expect(res.cookie).toHaveBeenCalledWith('auth_token', 'jwt-token', {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
        });
        expect(res.redirect).toHaveBeenCalledWith(ENDPOINT.AUTH_MICROSOFT_CALLBACK);
    });

    it('loggea error y redirige con AuthenticationFailed cuando callbackService falla', async () => {
        const req = {} as Request;
        const res = createMockResponse();
        const next = jest.fn() as NextFunction;
        const profile = makeProfile();
        const error = new Error('service fail');

        mockedCallbackService.mockRejectedValue(error);
        mockPassportAuthenticateResult(null, profile);

        await callbackController(req, res, next);

        expect(mockedLoggerError).toHaveBeenCalledWith(error, 'Microsoft callback error:');
        expect(res.redirect).toHaveBeenCalledWith(
            `${ENDPOINT.AUTH_MICROSOFT_CALLBACK}?error=AuthenticationFailed`,
        );
    });
});