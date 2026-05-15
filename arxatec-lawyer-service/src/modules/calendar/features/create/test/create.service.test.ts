import { CALENDAR_MESSAGES } from '../../../../../constants';
import { HttpStatusCodes } from '../../../../../constants/http_status_codes';
import type { AuthUser, RequestWorkspace } from '../../../../../types';
import { parseDateAsUserTimezoneUtc } from '../../../../../utils/date';
import {
    createCalendarEvent,
    findCaseById,
    findTimezoneByUserId,
} from '../data/create.repository';
import { createService } from '../presentation/create.service';

jest.mock('../data/create.repository', () => ({
    createCalendarEvent: jest.fn(),
    findCaseById: jest.fn(),
    findTimezoneByUserId: jest.fn(),
}));

jest.mock('../../../../../utils/date', () => ({
    parseDateAsUserTimezoneUtc: jest.fn(),
}));

const mockedCreateCalendarEvent = jest.mocked(createCalendarEvent);
const mockedFindCaseById = jest.mocked(findCaseById);
const mockedFindTimezoneByUserId = jest.mocked(findTimezoneByUserId);
const mockedParseDateAsUserTimezoneUtc = jest.mocked(parseDateAsUserTimezoneUtc);

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440002';
const EVENT_ID = '550e8400-e29b-41d4-a716-446655440003';

function buildUserMock(overrides: Partial<AuthUser> = {}): AuthUser {
    return {
        id: USER_ID,
        email: 'ada@example.com',
        name: 'Ada Lovelace',
        ...overrides,
    };
}

function buildWorkspaceMock(
    overrides: Partial<RequestWorkspace> = {},
): RequestWorkspace {
    return {
        id: WORKSPACE_ID,
        name: 'Workspace Test',
        role: 'owner',
        ...overrides,
    };
}

describe('createService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea un evento sin case_id usando timezone del usuario y normalizando textos', async () => {
        const startDateUtc = new Date('2026-04-01T15:00:00.000Z');
        const endDateUtc = new Date('2026-04-01T16:00:00.000Z');

        mockedFindTimezoneByUserId.mockResolvedValue({ timezone: 'America/Lima' });
        mockedParseDateAsUserTimezoneUtc
            .mockReturnValueOnce(startDateUtc)
            .mockReturnValueOnce(endDateUtc);
        mockedCreateCalendarEvent.mockResolvedValue({ id: EVENT_ID });

        await createService(
            {
                title: '  Audiencia inicial  ',
                description: '  Reunión con cliente  ',
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
                location: '  Sala 1  ',
                color: 'blue',
                reminder_minutes: 30,
            },
            buildUserMock(),
            buildWorkspaceMock(),
        );

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledTimes(1);
        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith(USER_ID);

        expect(mockedFindCaseById).not.toHaveBeenCalled();

        expect(mockedParseDateAsUserTimezoneUtc).toHaveBeenNthCalledWith(
            1,
            '2026-04-01T10:00:00.000Z',
            'America/Lima',
        );
        expect(mockedParseDateAsUserTimezoneUtc).toHaveBeenNthCalledWith(
            2,
            '2026-04-01T11:00:00.000Z',
            'America/Lima',
        );

        expect(mockedCreateCalendarEvent).toHaveBeenCalledTimes(1);
        expect(mockedCreateCalendarEvent).toHaveBeenCalledWith({
            title: 'Audiencia inicial',
            description: 'Reunión con cliente',
            start_date: startDateUtc,
            end_date: endDateUtc,
            location: 'Sala 1',
            reminder_minutes: 30,
            workspace_id: WORKSPACE_ID,
            created_by_user_id: USER_ID,
            case_id: null,
            color: 'blue',
        });
    });

    it('crea un evento cuando el case_id existe dentro del workspace', async () => {
        const startDateUtc = new Date('2026-04-01T15:00:00.000Z');
        const endDateUtc = new Date('2026-04-01T16:00:00.000Z');

        mockedFindTimezoneByUserId.mockResolvedValue({ timezone: 'America/Lima' });
        mockedFindCaseById.mockResolvedValue({
            id: CASE_ID,
            workspace_id: WORKSPACE_ID,
        });
        mockedParseDateAsUserTimezoneUtc
            .mockReturnValueOnce(startDateUtc)
            .mockReturnValueOnce(endDateUtc);
        mockedCreateCalendarEvent.mockResolvedValue({ id: EVENT_ID });

        await createService(
            {
                title: 'Evento de caso',
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
                color: 'red',
                case_id: CASE_ID,
            },
            buildUserMock(),
            buildWorkspaceMock(),
        );

        expect(mockedFindCaseById).toHaveBeenCalledTimes(1);
        expect(mockedFindCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedCreateCalendarEvent).toHaveBeenCalledTimes(1);
        expect(mockedCreateCalendarEvent).toHaveBeenCalledWith({
            title: 'Evento de caso',
            description: null,
            start_date: startDateUtc,
            end_date: endDateUtc,
            location: null,
            reminder_minutes: null,
            workspace_id: WORKSPACE_ID,
            created_by_user_id: USER_ID,
            case_id: CASE_ID,
            color: 'red',
        });
    });

    it('lanza 400 cuando el case_id no existe o no pertenece al workspace', async () => {
        mockedFindTimezoneByUserId.mockResolvedValue({ timezone: 'America/Lima' });
        mockedFindCaseById.mockResolvedValue(null);

        await expect(
            createService(
                {
                    title: 'Evento de caso',
                    start_date: '2026-04-01T10:00:00.000Z',
                    end_date: '2026-04-01T11:00:00.000Z',
                    color: 'red',
                    case_id: CASE_ID,
                },
                buildUserMock(),
                buildWorkspaceMock(),
            ),
        ).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.CASE_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedFindCaseById).toHaveBeenCalledTimes(1);
        expect(mockedFindCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedCreateCalendarEvent).not.toHaveBeenCalled();
        expect(mockedParseDateAsUserTimezoneUtc).not.toHaveBeenCalled();
    });

    it('usa timezone undefined cuando el usuario no tiene preferencias', async () => {
        const startDateUtc = new Date('2026-04-01T10:00:00.000Z');
        const endDateUtc = new Date('2026-04-01T11:00:00.000Z');

        mockedFindTimezoneByUserId.mockResolvedValue(null);
        mockedParseDateAsUserTimezoneUtc
            .mockReturnValueOnce(startDateUtc)
            .mockReturnValueOnce(endDateUtc);
        mockedCreateCalendarEvent.mockResolvedValue({ id: EVENT_ID });

        await createService(
            {
                title: 'Evento interno',
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
                color: 'green',
            },
            buildUserMock(),
            buildWorkspaceMock(),
        );

        expect(mockedParseDateAsUserTimezoneUtc).toHaveBeenNthCalledWith(
            1,
            '2026-04-01T10:00:00.000Z',
            undefined,
        );
        expect(mockedParseDateAsUserTimezoneUtc).toHaveBeenNthCalledWith(
            2,
            '2026-04-01T11:00:00.000Z',
            undefined,
        );
    });
});