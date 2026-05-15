import { getService } from '../presentation/get.service';
import {
    findTimezoneByUserId,
    getCalendarEventWithDetails,
} from '../data/get.repository';
import { toUserTimezoneISO } from '../../../../../utils/date';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { CalendarEventWithDetails } from '../domain/get.type';

jest.mock('../data/get.repository', () => ({
    getCalendarEventWithDetails: jest.fn(),
    findTimezoneByUserId: jest.fn(),
}));

jest.mock('../../../../../utils/date', () => ({
    toUserTimezoneISO: jest.fn(),
}));

jest.mock('../../../../../utils', () => ({
    AppError: class AppError extends Error {
        statusCode: number;

        constructor(message: string, statusCode: number) {
            super(message);
            this.statusCode = statusCode;
        }
    },
}));

jest.mock('../../../../../config', () => ({
    logger: {
        info: jest.fn(),
    },
}));

const mockedGetCalendarEventWithDetails = jest.mocked(getCalendarEventWithDetails);
const mockedFindTimezoneByUserId = jest.mocked(findTimezoneByUserId);
const mockedToUserTimezoneISO = jest.mocked(toUserTimezoneISO);

function makeCalendarEvent(
    overrides?: Partial<CalendarEventWithDetails>,
): CalendarEventWithDetails {
    return {
        id: '550e8400-e29b-41d4-a716-446655440000',
        title: 'Audiencia inicial',
        description: 'Reunión con cliente',
        start_date: new Date('2026-04-01T15:00:00.000Z'),
        end_date: new Date('2026-04-01T16:00:00.000Z'),
        location: 'Sala 1',
        reminder_minutes: 30,
        case_id: '660e8400-e29b-41d4-a716-446655440000',
        user_id: 'user-1',
        color: 'blue',
        user_details: {
            user_id: 'user-1',
            user: {
                id: 'user-1',
                first_name: 'Ada',
                last_name: 'Lovelace',
            },
        },
        ...overrides,
    };
}

describe('getService', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('retorna el evento convertido a la zona horaria del usuario', async () => {
        const event = makeCalendarEvent();

        mockedGetCalendarEventWithDetails.mockResolvedValue(event);
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2026-04-01T10:00:00.000-05:00')
            .mockReturnValueOnce('2026-04-01T11:00:00.000-05:00');

        const result = await getService(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
            'user-1',
        );

        expect(mockedGetCalendarEventWithDetails).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
        );

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            1,
            new Date('2026-04-01T15:00:00.000Z'),
            'America/Lima',
        );

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            2,
            new Date('2026-04-01T16:00:00.000Z'),
            'America/Lima',
        );

        expect(result).toEqual({
            id: '550e8400-e29b-41d4-a716-446655440000',
            title: 'Audiencia inicial',
            description: 'Reunión con cliente',
            start_date: '2026-04-01T10:00:00.000-05:00',
            end_date: '2026-04-01T11:00:00.000-05:00',
            location: 'Sala 1',
            reminder_minutes: 30,
            color: 'blue',
            case_id: '660e8400-e29b-41d4-a716-446655440000',
        });
    });

    it('retorna campos opcionales como undefined cuando el evento no los tiene', async () => {
        const event = makeCalendarEvent({
            description: null,
            location: null,
            reminder_minutes: null,
            case_id: null,
        });

        mockedGetCalendarEventWithDetails.mockResolvedValue(event);
        mockedFindTimezoneByUserId.mockResolvedValue(null);

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2026-04-01T15:00:00.000Z')
            .mockReturnValueOnce('2026-04-01T16:00:00.000Z');

        const result = await getService(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
            'user-1',
        );

        expect(mockedGetCalendarEventWithDetails).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
        );

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            1,
            new Date('2026-04-01T15:00:00.000Z'),
            null,
        );

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(
            2,
            new Date('2026-04-01T16:00:00.000Z'),
            null,
        );

        expect(result).toEqual({
            id: '550e8400-e29b-41d4-a716-446655440000',
            title: 'Audiencia inicial',
            description: undefined,
            start_date: '2026-04-01T15:00:00.000Z',
            end_date: '2026-04-01T16:00:00.000Z',
            location: undefined,
            reminder_minutes: undefined,
            color: 'blue',
            case_id: undefined,
        });
    });

    it('lanza 404 cuando el evento no existe en el workspace', async () => {
        mockedGetCalendarEventWithDetails.mockResolvedValue(null);
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });

        await expect(
            getService(
                '550e8400-e29b-41d4-a716-446655440000',
                'workspace-1',
                'user-1',
            ),
        ).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedGetCalendarEventWithDetails).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
        );

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');
        expect(mockedToUserTimezoneISO).not.toHaveBeenCalled();
    });
});