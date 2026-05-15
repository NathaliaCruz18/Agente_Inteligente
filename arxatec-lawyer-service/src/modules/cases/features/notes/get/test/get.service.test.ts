import { CASES_NOTES_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { findNoteById } from '../data/get.repository';
import { getService } from '../presentation/get.service';

jest.mock('../../../../../../utils', () => ({
    AppError: class AppError extends Error {
        statusCode: number;

        constructor(message: string, statusCode: number) {
            super(message);
            this.name = 'AppError';
            this.statusCode = statusCode;
        }
    },
}));

jest.mock('../data/get.repository', () => ({
    findNoteById: jest.fn(),
}));

jest.mock('../../../../../../config', () => ({
    logger: {
        info: jest.fn(),
    },
}));

const mockedFindNoteById = jest.mocked(findNoteById);

const NOTE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

type FindNoteByIdResult = Awaited<ReturnType<typeof findNoteById>>;

describe('getService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna la nota cuando existe dentro del workspace', async () => {
        const foundNote: FindNoteByIdResult = {
            id: NOTE_ID,
            title: 'Nota inicial',
            content: 'Contenido de la nota',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindNoteById.mockResolvedValue(foundNote);

        const result = await getService(NOTE_ID, WORKSPACE_ID);

        expect(mockedFindNoteById).toHaveBeenCalledWith(NOTE_ID, WORKSPACE_ID);

        expect(result).toEqual({
            id: NOTE_ID,
            title: 'Nota inicial',
            content: 'Contenido de la nota',
            created_at: foundNote.created_at,
        });
    });

    it('lanza AppError 404 cuando la nota no existe en el workspace', async () => {
        mockedFindNoteById.mockResolvedValue(null);

        await expect(getService(NOTE_ID, WORKSPACE_ID)).rejects.toMatchObject({
            name: 'AppError',
            message: CASES_NOTES_MESSAGES.NOTE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindNoteById).toHaveBeenCalledWith(NOTE_ID, WORKSPACE_ID);
    });
});