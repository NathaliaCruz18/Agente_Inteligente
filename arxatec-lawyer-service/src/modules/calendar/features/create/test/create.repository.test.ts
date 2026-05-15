import prisma from '../../../../../config/prisma_client';
import { toPrismaCalendarColor } from '../../../../../infrastructure';
import {
    createCalendarEvent,
    findCaseById,
    findTimezoneByUserId,
} from '../data/create.repository';

jest.mock('../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        calendar_events: {
            create: jest.fn(),
        },
        cases: {
            findFirst: jest.fn(),
        },
        preferences: {
            findUnique: jest.fn(),
        },
    },
}));

jest.mock('../../../../../infrastructure', () => ({
    toPrismaCalendarColor: jest.fn(),
}));

type CalendarEventCreateResult = Awaited<ReturnType<typeof createCalendarEvent>>;
type CaseFindResult = Awaited<ReturnType<typeof findCaseById>>;
type PreferenceFindResult = Awaited<ReturnType<typeof findTimezoneByUserId>>;

const mockedCalendarEventsCreate = prisma.calendar_events
    .create as unknown as jest.MockedFunction<
        (args: unknown) => Promise<CalendarEventCreateResult>
    >;

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<CaseFindResult>
>;

const mockedPreferencesFindUnique = prisma.preferences
    .findUnique as unknown as jest.MockedFunction<
        (args: unknown) => Promise<PreferenceFindResult>
    >;

const mockedToPrismaCalendarColor = jest.mocked(toPrismaCalendarColor);

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440002';
const EVENT_ID = '550e8400-e29b-41d4-a716-446655440003';

describe('create.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createCalendarEvent', () => {
        it('crea un evento de calendario con case_id cuando se proporciona', async () => {
            const startDate = new Date('2026-04-01T15:00:00.000Z');
            const endDate = new Date('2026-04-01T16:00:00.000Z');

            const event: CalendarEventCreateResult = {
                id: EVENT_ID,
            };

            mockedToPrismaCalendarColor.mockReturnValue('blue');
            mockedCalendarEventsCreate.mockResolvedValue(event);

            const result = await createCalendarEvent({
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                start_date: startDate,
                end_date: endDate,
                location: 'Sala 1',
                reminder_minutes: 30,
                color: 'blue',
                workspace_id: WORKSPACE_ID,
                created_by_user_id: USER_ID,
                case_id: CASE_ID,
            });

            expect(mockedToPrismaCalendarColor).toHaveBeenCalledTimes(1);
            expect(mockedToPrismaCalendarColor).toHaveBeenCalledWith('blue');

            expect(mockedCalendarEventsCreate).toHaveBeenCalledTimes(1);
            expect(mockedCalendarEventsCreate).toHaveBeenCalledWith({
                data: {
                    title: 'Audiencia inicial',
                    description: 'Reunión con cliente',
                    start_date: startDate,
                    end_date: endDate,
                    location: 'Sala 1',
                    reminder_minutes: 30,
                    color: 'blue',
                    workspace_id: WORKSPACE_ID,
                    created_by_user_id: USER_ID,
                    case_id: CASE_ID,
                },
                select: { id: true },
            });

            expect(result).toEqual(event);
        });

        it('crea un evento con case_id null cuando no se proporciona case_id', async () => {
            const startDate = new Date('2026-04-01T15:00:00.000Z');
            const endDate = new Date('2026-04-01T16:00:00.000Z');

            const event: CalendarEventCreateResult = {
                id: EVENT_ID,
            };

            mockedToPrismaCalendarColor.mockReturnValue('green');
            mockedCalendarEventsCreate.mockResolvedValue(event);

            const result = await createCalendarEvent({
                title: 'Evento interno',
                description: null,
                start_date: startDate,
                end_date: endDate,
                location: null,
                reminder_minutes: null,
                color: 'green',
                workspace_id: WORKSPACE_ID,
                created_by_user_id: USER_ID,
                case_id: null,
            });

            expect(mockedToPrismaCalendarColor).toHaveBeenCalledTimes(1);
            expect(mockedToPrismaCalendarColor).toHaveBeenCalledWith('green');

            expect(mockedCalendarEventsCreate).toHaveBeenCalledTimes(1);
            expect(mockedCalendarEventsCreate).toHaveBeenCalledWith({
                data: {
                    title: 'Evento interno',
                    description: null,
                    start_date: startDate,
                    end_date: endDate,
                    location: null,
                    reminder_minutes: null,
                    color: 'green',
                    workspace_id: WORKSPACE_ID,
                    created_by_user_id: USER_ID,
                    case_id: null,
                },
                select: { id: true },
            });

            expect(result).toEqual(event);
        });
    });

    describe('findCaseById', () => {
        it('busca un caso por id y workspace_id seleccionando solo id y workspace_id', async () => {
            const caseData: CaseFindResult = {
                id: CASE_ID,
                workspace_id: WORKSPACE_ID,
            };

            mockedCasesFindFirst.mockResolvedValue(caseData);

            const result = await findCaseById(CASE_ID, WORKSPACE_ID);

            expect(mockedCasesFindFirst).toHaveBeenCalledTimes(1);
            expect(mockedCasesFindFirst).toHaveBeenCalledWith({
                where: {
                    id: CASE_ID,
                    workspace_id: WORKSPACE_ID,
                },
                select: {
                    id: true,
                    workspace_id: true,
                },
            });

            expect(result).toEqual(caseData);
        });
    });

    describe('findTimezoneByUserId', () => {
        it('busca la zona horaria del usuario seleccionando solo timezone', async () => {
            const preferences: PreferenceFindResult = {
                timezone: 'America/Lima',
            };

            mockedPreferencesFindUnique.mockResolvedValue(preferences);

            const result = await findTimezoneByUserId(USER_ID);

            expect(mockedPreferencesFindUnique).toHaveBeenCalledTimes(1);
            expect(mockedPreferencesFindUnique).toHaveBeenCalledWith({
                where: { user_id: USER_ID },
                select: { timezone: true },
            });

            expect(result).toEqual(preferences);
        });
    });
});