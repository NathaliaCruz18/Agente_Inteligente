import prisma from '../../../../../../config/prisma_client';
import { findNotesById } from '../data/get_list.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        notes: {
            findMany: jest.fn(),
        },
    },
}));

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const REFERENCE_CODE = 'CASE-001';
const NOTE_ID = '550e8400-e29b-41d4-a716-446655440020';

type FindNotesByIdResult = Awaited<ReturnType<typeof findNotesById>>;

const mockedNotesFindMany = prisma.notes.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<FindNotesByIdResult>
>;

describe('notes get_list repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('busca notas por case id UUID o reference_code cuando id tiene longitud 36', async () => {
        const notes: FindNotesByIdResult = [
            {
                id: NOTE_ID,
                title: 'Nota inicial',
                content: 'Contenido de la nota',
                created_at: new Date('2026-01-01T00:00:00.000Z'),
            },
        ];

        mockedNotesFindMany.mockResolvedValue(notes);

        const result = await findNotesById(CASE_ID, WORKSPACE_ID);

        expect(mockedNotesFindMany).toHaveBeenCalledWith({
            where: {
                case: {
                    workspace_id: WORKSPACE_ID,
                    OR: [{ id: CASE_ID }, { reference_code: CASE_ID }],
                },
            },
            select: {
                id: true,
                title: true,
                content: true,
                created_at: true,
            },
        });

        expect(result).toEqual(notes);
    });

    it('busca notas por reference_code cuando id no tiene longitud 36', async () => {
        const notes: FindNotesByIdResult = [];

        mockedNotesFindMany.mockResolvedValue(notes);

        const result = await findNotesById(REFERENCE_CODE, WORKSPACE_ID);

        expect(mockedNotesFindMany).toHaveBeenCalledWith({
            where: {
                case: {
                    workspace_id: WORKSPACE_ID,
                    reference_code: REFERENCE_CODE,
                },
            },
            select: {
                id: true,
                title: true,
                content: true,
                created_at: true,
            },
        });

        expect(result).toEqual([]);
    });
});