import { updateHourService } from '../presentation/update_hour.service';
import {
    findEventById,
    findTimezoneByUserId,
    updateEventTime,
} from '../data/update_hour.repository';
import { parseDateAsUserTimezoneUtc } from '../../../../../utils/date';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { AuthUser, RequestWorkspace } from '../../../../../types';

jest.mock('../data/update_hour.repository', () => ({
    findEventById: jest.fn(),
    findTimezoneByUserId: jest.fn(),
    updateEventTime: jest.fn(),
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
const mockedFindTimezoneByUserId = jest.mocked(findTimezoneByUserId);
const mockedUpdateEventTime = jest.mocked(updateEventTime);
const mockedParseDateAsUserTimezoneUtc = jest.mocked(parseDateAsUserTimezoneUtc);

type ExistingEvent = NonNullable<Awaited<ReturnType<typeof findEventById>>>;

const EVENT_ID = '550e8400-e29b-41d4-a716-446655440000';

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

function makeExistingEvent(): ExistingEvent {
    return {
        id: EVENT_ID,
        workspace_id: 'workspace-1',
    };
}

describe('updateHourService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza 404 cuando el evento no existe en el workspace', async () => {
        mockedFindEventById.mockResolvedValue(null);

        await expect(
            updateHourService(
                EVENT_ID,
                {
                    start_date: '2026-04-01T10:00:00.000Z',
                    end_date: '2026-04-01T11:00:00.000Z',
                },
                user,
                workspace,
            ),
        ).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindEventById).toHaveBeenCalledWith(EVENT_ID, 'workspace-1');
        expect(mockedFindTimezoneByUserId).not.toHaveBeenCalled();
        expect(mockedParseDateAsUserTimezoneUtc).not.toHaveBeenCalled();
        expect(mockedUpdateEventTime).not.toHaveBeenCalled();
    });

    it('actualiza correctamente la hora del evento usando la timezone del usuario', async () => {
        const startDate = new Date('2026-04-01T15:00:00.000Z');
        const endDate = new Date('2026-04-01T16:00:00.000Z');

        mockedFindEventById.mockResolvedValue(makeExistingEvent());
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });

        mockedParseDateAsUserTimezoneUtc
            .mockReturnValueOnce(startDate)
            .mockReturnValueOnce(endDate);

        mockedUpdateEventTime.mockResolvedValue({
            id: EVENT_ID,
        });

        await updateHourService(
            EVENT_ID,
            {
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
            },
            user,
            workspace,
        );

        expect(mockedFindEventById).toHaveBeenCalledWith(EVENT_ID, 'workspace-1');
        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');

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

        expect(mockedUpdateEventTime).toHaveBeenCalledWith(EVENT_ID, startDate, endDate);
    });

    it('usa timezone undefined cuando el usuario no tiene preferencia configurada', async () => {
        const startDate = new Date('2026-04-01T10:00:00.000Z');
        const endDate = new Date('2026-04-01T11:00:00.000Z');

        mockedFindEventById.mockResolvedValue(makeExistingEvent());
        mockedFindTimezoneByUserId.mockResolvedValue(null);

        mockedParseDateAsUserTimezoneUtc
            .mockReturnValueOnce(startDate)
            .mockReturnValueOnce(endDate);

        mockedUpdateEventTime.mockResolvedValue({
            id: EVENT_ID,
        });

        await updateHourService(
            EVENT_ID,
            {
                start_date: '2026-04-01T10:00:00.000Z',
                end_date: '2026-04-01T11:00:00.000Z',
            },
            user,
            workspace,
        );

        expect(mockedFindTimezoneByUserId).toHaveBeenCalledWith('user-1');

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

        expect(mockedUpdateEventTime).toHaveBeenCalledWith(EVENT_ID, startDate, endDate);
    });

    it('lanza 400 cuando la fecha inicial convertida es mayor o igual que la fecha final convertida', async () => {
        const sameDate = new Date('2026-04-01T15:00:00.000Z');

        mockedFindEventById.mockResolvedValue(makeExistingEvent());
        mockedFindTimezoneByUserId.mockResolvedValue({
            timezone: 'America/Lima',
        });

        mockedParseDateAsUserTimezoneUtc
            .mockReturnValueOnce(sameDate)
            .mockReturnValueOnce(sameDate);

        await expect(
            updateHourService(
                EVENT_ID,
                {
                    start_date: '2026-04-01T10:00:00.000Z',
                    end_date: '2026-04-01T11:00:00.000Z',
                },
                user,
                workspace,
            ),
        ).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.START_DATE_BEFORE_END_DATE_ERROR,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedUpdateEventTime).not.toHaveBeenCalled();
    });
});