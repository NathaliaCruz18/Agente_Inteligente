import { deleteService } from '../presentation/delete.service';
import { findEventById, deleteEventById } from '../data/delete.repository';
import { CALENDAR_MESSAGES, HttpStatusCodes } from '../../../../../constants';
import { RequestWorkspace } from '../../../../../types';

jest.mock('../data/delete.repository', () => ({
    findEventById: jest.fn(),
    deleteEventById: jest.fn(),
}));

const mockedFindEventById = findEventById as jest.MockedFunction<typeof findEventById>;
const mockedDeleteEventById = deleteEventById as jest.MockedFunction<typeof deleteEventById>;

type FoundEvent = Awaited<ReturnType<typeof findEventById>>;
type DeleteResult = Awaited<ReturnType<typeof deleteEventById>>;

const EVENT_ID = '550e8400-e29b-41d4-a716-446655440000';

function makeWorkspace(overrides: Partial<RequestWorkspace> = {}): RequestWorkspace {
    return {
        id: 'workspace-1',
        name: 'Workspace Test',
        role: 'owner',
        ...overrides,
    };
}

describe('deleteService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lanza 404 cuando el evento no existe en el workspace', async () => {
        mockedFindEventById.mockResolvedValue(null);

        await expect(deleteService(EVENT_ID, makeWorkspace())).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindEventById).toHaveBeenCalledWith(EVENT_ID, 'workspace-1');
        expect(mockedDeleteEventById).not.toHaveBeenCalled();
    });

    it('elimina el evento cuando existe en el workspace', async () => {
        const foundEvent: FoundEvent = {
            id: EVENT_ID,
            workspace_id: 'workspace-1',
        };

        const deleteResult: DeleteResult = {
            count: 1,
        };

        mockedFindEventById.mockResolvedValue(foundEvent);
        mockedDeleteEventById.mockResolvedValue(deleteResult);

        await deleteService(EVENT_ID, makeWorkspace());

        expect(mockedFindEventById).toHaveBeenCalledWith(EVENT_ID, 'workspace-1');
        expect(mockedDeleteEventById).toHaveBeenCalledWith(EVENT_ID, 'workspace-1');
    });

    it('lanza 404 cuando el evento existía pero deleteMany no elimina registros', async () => {
        const foundEvent: FoundEvent = {
            id: EVENT_ID,
            workspace_id: 'workspace-1',
        };

        const deleteResult: DeleteResult = {
            count: 0,
        };

        mockedFindEventById.mockResolvedValue(foundEvent);
        mockedDeleteEventById.mockResolvedValue(deleteResult);

        await expect(deleteService(EVENT_ID, makeWorkspace())).rejects.toMatchObject({
            message: CALENDAR_MESSAGES.EVENT_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindEventById).toHaveBeenCalledWith(EVENT_ID, 'workspace-1');
        expect(mockedDeleteEventById).toHaveBeenCalledWith(EVENT_ID, 'workspace-1');
    });

    it('propaga el error cuando deleteEventById falla', async () => {
        const foundEvent: FoundEvent = {
            id: EVENT_ID,
            workspace_id: 'workspace-1',
        };

        mockedFindEventById.mockResolvedValue(foundEvent);
        mockedDeleteEventById.mockRejectedValue(new Error('delete failed'));

        await expect(deleteService(EVENT_ID, makeWorkspace())).rejects.toThrow('delete failed');

        expect(mockedFindEventById).toHaveBeenCalledWith(EVENT_ID, 'workspace-1');
        expect(mockedDeleteEventById).toHaveBeenCalledWith(EVENT_ID, 'workspace-1');
    });
});