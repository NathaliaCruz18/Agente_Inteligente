import { AppError } from '../../../../../../utils';
import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteNoteById, findNoteById } from '../data/delete.repository';
import { deleteService } from '../presentation/delete.service';

jest.mock('../data/delete.repository', () => ({
    deleteNoteById: jest.fn(),
    findNoteById: jest.fn(),
}));

const mockedFindNoteById = jest.mocked(findNoteById);
const mockedDeleteNoteById = jest.mocked(deleteNoteById);

const NOTE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

type FindNoteByIdResult = Awaited<ReturnType<typeof findNoteById>>;
type DeleteNoteByIdResult = Awaited<ReturnType<typeof deleteNoteById>>;

describe('deleteService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('elimina la nota cuando existe dentro del workspace', async () => {
        const foundNote: FindNoteByIdResult = {
            id: NOTE_ID,
            title: 'Nota inicial',
            content: 'Contenido de la nota',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        const deletedNote: DeleteNoteByIdResult = {
            id: NOTE_ID,
            case_id: CASE_ID,
            title: 'Nota inicial',
            content: 'Contenido de la nota',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindNoteById.mockResolvedValue(foundNote);
        mockedDeleteNoteById.mockResolvedValue(deletedNote);

        await expect(deleteService(NOTE_ID, WORKSPACE_ID)).resolves.toBeUndefined();

        expect(mockedFindNoteById).toHaveBeenCalledWith(NOTE_ID, WORKSPACE_ID);
        expect(mockedDeleteNoteById).toHaveBeenCalledWith(NOTE_ID);
    });

    it('lanza AppError 404 cuando la nota no existe en el workspace', async () => {
        mockedFindNoteById.mockResolvedValue(null);

        await expect(deleteService(NOTE_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_NOTES_MESSAGES.NOTE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedFindNoteById).toHaveBeenCalledWith(NOTE_ID, WORKSPACE_ID);
        expect(mockedDeleteNoteById).not.toHaveBeenCalled();
    });
});