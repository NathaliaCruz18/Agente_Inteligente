import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { findNoteById, updateNote } from '../data/update.repository';
import type { UpdateRequest } from '../domain/update.payload';
import { updateService } from '../presentation/update.service';

jest.mock('../data/update.repository', () => ({
    findNoteById: jest.fn(),
    updateNote: jest.fn(),
}));

jest.mock('../../../../../../utils', () => {
    class AppError extends Error {
        statusCode: number;

        constructor(message: string, statusCode: number) {
            super(message);
            this.statusCode = statusCode;
        }
    }

    return {
        AppError,
    };
});

const mockedFindNoteById = jest.mocked(findNoteById);
const mockedUpdateNote = jest.mocked(updateNote);

const NOTE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

type FindNoteByIdResult = Awaited<ReturnType<typeof findNoteById>>;
type UpdateNoteResult = Awaited<ReturnType<typeof updateNote>>;

describe('updateService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza la nota cuando existe dentro del workspace', async () => {
        const request: UpdateRequest = {
            title: 'Nota actualizada',
            content: 'Contenido actualizado',
        };

        const foundNote: FindNoteByIdResult = {
            id: NOTE_ID,
        };

        const updatedNote: UpdateNoteResult = {
            id: NOTE_ID,
            case_id: '550e8400-e29b-41d4-a716-446655440020',
            title: 'Nota actualizada',
            content: 'Contenido actualizado',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindNoteById.mockResolvedValue(foundNote);
        mockedUpdateNote.mockResolvedValue(updatedNote);

        await updateService(NOTE_ID, request, WORKSPACE_ID);

        expect(mockedFindNoteById).toHaveBeenCalledWith(NOTE_ID, WORKSPACE_ID);
        expect(mockedUpdateNote).toHaveBeenCalledWith(request, NOTE_ID);
    });

    it('lanza AppError 404 cuando la nota no existe en el workspace', async () => {
        const request: UpdateRequest = {
            title: 'Nota actualizada',
            content: 'Contenido actualizado',
        };

        mockedFindNoteById.mockResolvedValue(null);

        await expect(updateService(NOTE_ID, request, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_NOTES_MESSAGES.NOTE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindNoteById).toHaveBeenCalledWith(NOTE_ID, WORKSPACE_ID);
        expect(mockedUpdateNote).not.toHaveBeenCalled();
    });
});