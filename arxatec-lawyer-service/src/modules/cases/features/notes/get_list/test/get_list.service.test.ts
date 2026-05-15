import { findNotesById } from '../data/get_list.repository';
import { getListService } from '../presentation/get_list.service';

jest.mock('../data/get_list.repository', () => ({
    findNotesById: jest.fn(),
}));

const mockedFindNotesById = jest.mocked(findNotesById);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const NOTE_ID = '550e8400-e29b-41d4-a716-446655440020';

type FindNotesByIdResult = Awaited<ReturnType<typeof findNotesById>>;

describe('getListService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna notas mapeadas cuando existen', async () => {
        const createdAt = new Date('2026-01-01T00:00:00.000Z');

        const foundNotes: FindNotesByIdResult = [
            {
                id: NOTE_ID,
                title: 'Nota inicial',
                content: 'Contenido de la nota',
                created_at: createdAt,
            },
        ];

        mockedFindNotesById.mockResolvedValue(foundNotes);

        const result = await getListService(CASE_ID, WORKSPACE_ID);

        expect(mockedFindNotesById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(result).toEqual([
            {
                id: NOTE_ID,
                title: 'Nota inicial',
                content: 'Contenido de la nota',
                created_at: createdAt,
            },
        ]);
    });

    it('retorna array vacío cuando no existen notas', async () => {
        mockedFindNotesById.mockResolvedValue([]);

        const result = await getListService(CASE_ID, WORKSPACE_ID);

        expect(mockedFindNotesById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(result).toEqual([]);
    });
});