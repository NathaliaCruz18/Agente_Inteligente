import { getListService } from '../presentation/get_list.service';
import { findEvents, findTimezoneByUserId } from '../data/get_list.repository';
import { toUserTimezoneISO } from '../../../../../utils/date';
import { fromPrismaCalendarColor } from '../../../../../infrastructure';
import { GetListRequest, GetListResponse } from '../domain/get_list.payload';
import { RequestWorkspace } from '../../../../../types';

jest.mock('../data/get_list.repository', () => ({
    findEvents: jest.fn(),
    findTimezoneByUserId: jest.fn(),
}));

jest.mock('../../../../../utils/date', () => ({
    toUserTimezoneISO: jest.fn(),
}));

jest.mock('../../../../../infrastructure', () => ({
    fromPrismaCalendarColor: jest.fn((color: string) => color),
}));

const mockedFindEvents = jest.mocked(findEvents);
const mockedFindTimezoneByUserId = jest.mocked(findTimezoneByUserId);
const mockedToUserTimezoneISO = jest.mocked(toUserTimezoneISO);
const mockedFromPrismaCalendarColor = jest.mocked(fromPrismaCalendarColor);

type FindEventsResult = Awaited<ReturnType<typeof findEvents>>;

function makeWorkspace(): RequestWorkspace {
    return {
        id: 'workspace-1',
        name: 'Workspace Test',
        role: 'owner',
    };
}

describe('getListService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna lista vacía cuando no existen eventos', async () => {
        const query: GetListRequest = {};

        mockedFindEvents.mockResolvedValue([]);
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });

        const result = await getListService(query, makeWorkspace(), 'user-1');

        expect(mockedFindEvents).toHaveBeenCalledWith({
            workspaceId: 'workspace-1',
            caseId: undefined,
            start: undefined,
            end: undefined,
        });

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');
        expect(mockedToUserTimezoneISO).not.toHaveBeenCalled();
        expect(mockedFromPrismaCalendarColor).not.toHaveBeenCalled();
        expect(result).toEqual([]);
    });

    it('mapea correctamente eventos usando filtros y timezone del usuario', async () => {
        const query: GetListRequest = {
            start: '2026-04-01T00:00:00.000Z',
            end: '2026-04-30T23:59:59.000Z',
            case_id: '550e8400-e29b-41d4-a716-446655440000',
        };

        const startDate = new Date('2026-04-01T15:00:00.000Z');
        const endDate = new Date('2026-04-01T16:00:00.000Z');

        const rows: FindEventsResult = [
            {
                id: 'event-1',
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                start_date: startDate,
                end_date: endDate,
                location: 'Sala 1',
                reminder_minutes: 30,
                color: 'blue',
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
            },
            {
                id: 'event-2',
                title: 'Seguimiento',
                description: null,
                start_date: startDate,
                end_date: endDate,
                location: null,
                reminder_minutes: null,
                color: 'green',
                case: null,
            },
        ];

        mockedFindEvents.mockResolvedValue(rows);
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2026-04-01T10:00:00-05:00')
            .mockReturnValueOnce('2026-04-01T11:00:00-05:00')
            .mockReturnValueOnce('2026-04-01T10:00:00-05:00')
            .mockReturnValueOnce('2026-04-01T11:00:00-05:00');

        mockedFromPrismaCalendarColor
            .mockReturnValueOnce('blue')
            .mockReturnValueOnce('green');

        const result = await getListService(query, makeWorkspace(), 'user-1');

        expect(mockedFindEvents).toHaveBeenCalledWith({
            workspaceId: 'workspace-1',
            caseId: '550e8400-e29b-41d4-a716-446655440000',
            start: new Date('2026-04-01T00:00:00.000Z'),
            end: new Date('2026-04-30T23:59:59.000Z'),
        });

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');

        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(1, startDate, 'America/Lima');
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(2, endDate, 'America/Lima');
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(3, startDate, 'America/Lima');
        expect(mockedToUserTimezoneISO).toHaveBeenNthCalledWith(4, endDate, 'America/Lima');

        expect(mockedFromPrismaCalendarColor).toHaveBeenNthCalledWith(1, 'blue');
        expect(mockedFromPrismaCalendarColor).toHaveBeenNthCalledWith(2, 'green');

        const expected: GetListResponse = [
            {
                id: 'event-1',
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                start_date: '2026-04-01T10:00:00-05:00',
                end_date: '2026-04-01T11:00:00-05:00',
                location: 'Sala 1',
                reminder_minutes: 30,
                color: 'blue',
                case: {
                    id: '550e8400-e29b-41d4-a716-446655440000',
                    title: 'Caso Laboral',
                },
            },
            {
                id: 'event-2',
                title: 'Seguimiento',
                description: null,
                start_date: '2026-04-01T10:00:00-05:00',
                end_date: '2026-04-01T11:00:00-05:00',
                location: null,
                reminder_minutes: undefined,
                color: 'green',
                case: null,
            },
        ];

        expect(result).toEqual(expected);
    });

    it('usa timezone undefined cuando el usuario no tiene preferencias', async () => {
        const query: GetListRequest = {};

        const startDate = new Date('2026-04-01T15:00:00.000Z');
        const endDate = new Date('2026-04-01T16:00:00.000Z');

        const rows: FindEventsResult = [
            {
                id: 'event-1',
                title: 'Evento simple',
                description: null,
                start_date: startDate,
                end_date: endDate,
                location: null,
                reminder_minutes: null,
                color: 'gray',
                case: null,
            },
        ];

        mockedFindEvents.mockResolvedValue(rows);
        mockedFindTimezoneByUserId.mockResolvedValue(null);

        mockedToUserTimezoneISO
            .mockReturnValueOnce('2026-04-01T15:00:00.000Z')
            .mockReturnValueOnce('2026-04-01T16:00:00.000Z');

        mockedFromPrismaCalendarColor.mockReturnValueOnce('gray');

        const result = await getListService(query, makeWorkspace(), 'user-1');

        expect(mockedFindEvents).toHaveBeenCalledWith({
            workspaceId: 'workspace-1',
            caseId: undefined,
            start: undefined,
            end: undefined,
        });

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
                color: 'gray',
                case: null,
            },
        ]);
    });
});