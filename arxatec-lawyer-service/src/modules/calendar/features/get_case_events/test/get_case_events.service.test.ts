import { getCaseEventsService } from '../presentation/get_case_events.service';
import { findEventsByCase, findTimezoneByUserId } from '../data/get_case_events.repository';
import { toUserTimezoneISO } from '../../../../../utils/date';
import { fromPrismaCalendarColor } from '../../../../../infrastructure';
import { GetCaseEventsRequest } from '../domain/get_case_events.payload';

jest.mock('../data/get_case_events.repository', () => ({
    findEventsByCase: jest.fn(),
    findTimezoneByUserId: jest.fn(),
}));

jest.mock('../../../../../utils/date', () => ({
    toUserTimezoneISO: jest.fn(),
}));

jest.mock('../../../../../infrastructure', () => ({
    fromPrismaCalendarColor: jest.fn((color: string) => color),
}));

const mockedFindEventsByCase = jest.mocked(findEventsByCase);
const mockedFindTimezoneByUserId = jest.mocked(findTimezoneByUserId);
const mockedToUserTimezoneISO = jest.mocked(toUserTimezoneISO);
const mockedFromPrismaCalendarColor = jest.mocked(fromPrismaCalendarColor);

type FindEventsByCaseResult = Awaited<ReturnType<typeof findEventsByCase>>;

describe('getCaseEventsService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna lista vacía cuando no existen eventos para el caso', async () => {
        const request: GetCaseEventsRequest = {
            id: '550e8400-e29b-41d4-a716-446655440000',
        };

        mockedFindEventsByCase.mockResolvedValue([]);
        mockedFindTimezoneByUserId.mockResolvedValue({ timezone: 'America/Lima' });

        const result = await getCaseEventsService(request, 'workspace-1', 'user-1');

        expect(mockedFindEventsByCase).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
        );
        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');
        expect(mockedToUserTimezoneISO).not.toHaveBeenCalled();
        expect(mockedFromPrismaCalendarColor).not.toHaveBeenCalled();
        expect(result).toEqual([]);
    });

    it('mapea correctamente los eventos del caso usando el timezone del usuario', async () => {
        const request: GetCaseEventsRequest = {
            id: '550e8400-e29b-41d4-a716-446655440000',
        };

        const startDate = new Date('2026-04-01T15:00:00.000Z');
        const endDate = new Date('2026-04-01T16:00:00.000Z');

        const events: FindEventsByCaseResult = [
            {
                id: 'event-1',
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                start_date: startDate,
                end_date: endDate,
                location: 'Sala 1',
                reminder_minutes: 30,
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
                color: 'blue',
            },
            {
                id: 'event-2',
                title: 'Seguimiento',
                description: null,
                start_date: startDate,
                end_date: endDate,
                location: null,
                reminder_minutes: null,
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
                color: 'green',
            },
        ];

        mockedFindEventsByCase.mockResolvedValue(events);
        mockedFindTimezoneByUserId.mockResolvedValue({ timezone: 'America/Lima' });

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2026-04-01T10:00:00-05:00')
            .mockReturnValueOnce('2026-04-01T11:00:00-05:00')
            .mockReturnValueOnce('2026-04-01T10:00:00-05:00')
            .mockReturnValueOnce('2026-04-01T11:00:00-05:00');

        mockedFromPrismaCalendarColor
            .mockReturnValueOnce('blue')
            .mockReturnValueOnce('green');

        const result = await getCaseEventsService(request, 'workspace-1', 'user-1');

        expect(mockedFindEventsByCase).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
        );
        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(1, startDate, 'America/Lima');
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(2, endDate, 'America/Lima');
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(3, startDate, 'America/Lima');
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(4, endDate, 'America/Lima');

        expect(result).toEqual([
            {
                id: 'event-1',
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                start_date: '2026-04-01T10:00:00-05:00',
                end_date: '2026-04-01T11:00:00-05:00',
                location: 'Sala 1',
                reminder_minutes: 30,
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
                color: 'blue',
            },
            {
                id: 'event-2',
                title: 'Seguimiento',
                description: null,
                start_date: '2026-04-01T10:00:00-05:00',
                end_date: '2026-04-01T11:00:00-05:00',
                location: null,
                reminder_minutes: undefined,
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
                color: 'green',
            },
        ]);
    });

    it('usa timezone undefined cuando el usuario no tiene preferencias', async () => {
        const request: GetCaseEventsRequest = {
            id: '550e8400-e29b-41d4-a716-446655440000',
        };

        const startDate = new Date('2026-04-01T15:00:00.000Z');
        const endDate = new Date('2026-04-01T16:00:00.000Z');

        const events: FindEventsByCaseResult = [
            {
                id: 'event-1',
                title: 'Evento simple',
                description: null,
                start_date: startDate,
                end_date: endDate,
                location: null,
                reminder_minutes: null,
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
                color: 'gray',
            },
        ];

        mockedFindEventsByCase.mockResolvedValue(events);
        mockedFindTimezoneByUserId.mockResolvedValue(null);

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2026-04-01T15:00:00.000Z')
            .mockReturnValueOnce('2026-04-01T16:00:00.000Z');

        mockedFromPrismaCalendarColor.mockReturnValueOnce('gray');

        const result = await getCaseEventsService(request, 'workspace-1', 'user-1');

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(1, startDate, undefined);
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(2, endDate, undefined);

        expect(result).toEqual([
            {
                id: 'event-1',
                title: 'Evento simple',
                description: null,
                start_date: '2026-04-01T15:00:00.000Z',
                end_date: '2026-04-01T16:00:00.000Z',
                location: null,
                reminder_minutes: undefined,
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
                color: 'gray',
            },
        ]);
    });
});
