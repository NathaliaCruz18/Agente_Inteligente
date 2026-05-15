import { updateService } from '../presentation/update.service';
import {
    findEventById,
    findCaseById,
    findTimezoneByUserId,
    updateCalendarEventById,
} from '../data/update.repository';
import { parseDateAsUserTimezoneUtc } from '../../../../../utils/date';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { AuthUser, RequestWorkspace } from '../../../../../types';

jest.mock('../data/update.repository', () => ({
    findEventById: jest.fn(),
    findCaseById: jest.fn(),
    findTimezoneByUserId: jest.fn(),
    updateCalendarEventById: jest.fn(),
}));

jest.mock('../../../../../utils/date', () => ({
    parseDateAsUserTimezoneUtc: jest.fn(),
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

const mockedFindEventById = jest.mocked(findEventById);
const mockedFindCaseById = jest.mocked(findCaseById);
const mockedFindTimezoneByUserId = jest.mocked(findTimezoneByUserId);
const mockedUpdateCalendarEventById = jest.mocked(updateCalendarEventById);
const mockedParseDateAsUserTimezoneUtc = jest.mocked(parseDateAsUserTimezoneUtc);

const user: AuthUser = {
    id: 'user-1',
    email: 'ada@example.com',
    name: 'Ada Lovelace',
};

const workspace: RequestWorkspace = {
    id: 'workspace-1',
    name: 'Workspace Test',
    role: 'owner',
};

describe('updateService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza 404 cuando el evento no existe en el workspace', async () => {
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });
        mockedFindEventById.mockResolvedValue(null);

        await expect(
            updateService(
                '550e8400-e29b-41d4-a716-446655440000',
                { color: 'blue' },
                user,
                workspace,
            ),
        ).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');
        expect(mockedFindEventById).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
        );
        expect(mockedUpdateCalendarEventById).not.toHaveBeenCalled();
    });

    it('lanza 403 cuando el evento pertenece a otro workspace', async () => {
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });
        mockedFindEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
            workspace_id: 'workspace-2',
            case: null,
        });

        await expect(
            updateService(
                '550e8400-e29b-41d4-a716-446655440000',
                { color: 'blue' },
                user,
                workspace,
            ),
        ).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.NO_PERMISSIONS_TO_UPDATE_EVENT,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        });

        expect(mockedUpdateCalendarEventById).not.toHaveBeenCalled();
    });

    it('lanza 400 cuando se intenta conectar un caso inexistente', async () => {
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });
        mockedFindEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
            workspace_id: 'workspace-1',
            case: null,
        });
        mockedFindCaseById.mockResolvedValue(null);

        await expect(
            updateService(
                '550e8400-e29b-41d4-a716-446655440000',
                {
                    color: 'blue',
                    case_id: '660e8400-e29b-41d4-a716-446655440000',
                },
                user,
                workspace,
            ),
        ).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.CASE_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedFindCaseById).toHaveBeenCalledWith(
            '660e8400-e29b-41d4-a716-446655440000',
            'workspace-1',
        );
        expect(mockedUpdateCalendarEventById).not.toHaveBeenCalled();
    });

    it('lanza 403 cuando el caso pertenece a otro workspace', async () => {
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });
        mockedFindEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
            workspace_id: 'workspace-1',
            case: null,
        });
        mockedFindCaseById.mockResolvedValue({
            id: '660e8400-e29b-41d4-a716-446655440000',
            workspace_id: 'workspace-2',
        });

        await expect(
            updateService(
                '550e8400-e29b-41d4-a716-446655440000',
                {
                    color: 'blue',
                    case_id: '660e8400-e29b-41d4-a716-446655440000',
                },
                user,
                workspace,
            ),
        ).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.NO_PERMISSIONS_TO_UPDATE_EVENT,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        });

        expect(mockedUpdateCalendarEventById).not.toHaveBeenCalled();
    });

    it('actualiza campos básicos, fechas y conecta un caso', async () => {
        const startDate = new Date('2026-04-01T15:00:00.000Z');
        const endDate = new Date('2026-04-01T16:00:00.000Z');

        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });
        mockedFindEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
            workspace_id: 'workspace-1',
            case: null,
        });
        mockedFindCaseById.mockResolvedValue({
            id: '660e8400-e29b-41d4-a716-446655440000',
            workspace_id: 'workspace-1',
        });
        mockedParseDateAsUserTimezoneUtc
            .mockReturnValueOnce(startDate)
            .mockReturnValueOnce(endDate);
        mockedUpdateCalendarEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
        });

        await updateService(
            '550e8400-e29b-41d4-a716-446655440000',
            {
                title: '  Audiencia inicial  ',
                description: '  Reunión con cliente  ',
                location: '  Sala 1  ',
                reminder_minutes: 30,
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
                color: 'blue',
                case_id: '660e8400-e29b-41d4-a716-446655440000',
            },
            user,
            workspace,
        );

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

        expect(mockedUpdateCalendarEventById).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            {
                title: 'Audiencia inicial',
                description: 'Reunión con cliente',
                location: 'Sala 1',
                reminder_minutes: 30,
                color: 'blue',
                start_date: startDate,
                end_date: endDate,
                case: {
                    connect: {
                        id: '660e8400-e29b-41d4-a716-446655440000',
                    },
                },
            },
        );
    });

    it('desconecta el caso solo cuando case_id viene explícitamente como null', async () => {
        mockedFindTimezoneByUserId.mockResolvedValue(null);
        mockedFindEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
            workspace_id: 'workspace-1',
            case: {
                id: '660e8400-e29b-41d4-a716-446655440000',
                workspace_id: 'workspace-1',
            },
        });
        mockedUpdateCalendarEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
        });

        await updateService(
            '550e8400-e29b-41d4-a716-446655440000',
            {
                case_id: null,
                color: 'blue',
            },
            user,
            workspace,
        );

        expect(mockedFindCaseById).not.toHaveBeenCalled();
        expect(mockedUpdateCalendarEventById).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            {
                color: 'blue',
                case: {
                    disconnect: true,
                },
            },
        );
    });

    it('no modifica la relación del caso cuando case_id no viene en el request', async () => {
        mockedFindTimezoneByUserId.mockResolvedValue(null);
        mockedFindEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
            workspace_id: 'workspace-1',
            case: {
                id: '660e8400-e29b-41d4-a716-446655440000',
                workspace_id: 'workspace-1',
            },
        });
        mockedUpdateCalendarEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
        });

        await updateService(
            '550e8400-e29b-41d4-a716-446655440000',
            {
                title: '  Nuevo título  ',
                color: 'blue',
            },
            user,
            workspace,
        );

        expect(mockedFindCaseById).not.toHaveBeenCalled();
        expect(mockedUpdateCalendarEventById).toHaveBeenCalledWith(
            '550e8400-e29b-41d4-a716-446655440000',
            {
                title: 'Nuevo título',
                color: 'blue',
            },
        );
    });

    it('lanza 400 cuando start_date convertido es mayor o igual que end_date convertido', async () => {
        const sameDate = new Date('2026-04-01T15:00:00.000Z');

        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });
        mockedFindEventById.mockResolvedValue({
            id: '550e8400-e29b-41d4-a716-446655440000',
            workspace_id: 'workspace-1',
            case: null,
        });
        mockedParseDateAsUserTimezoneUtc
            .mockReturnValueOnce(sameDate)
            .mockReturnValueOnce(sameDate);

        await expect(
            updateService(
                '550e8400-e29b-41d4-a716-446655440000',
                {
                    start_date: '2026-04-01T10:00:00.000Z',
                    end_date: '2026-04-01T10:00:00.000Z',
                    color: 'blue',
                },
                user,
                workspace,
            ),
        ).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.START_DATE_BEFORE_END_DATE_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedUpdateCalendarEventById).not.toHaveBeenCalled();
    });
});