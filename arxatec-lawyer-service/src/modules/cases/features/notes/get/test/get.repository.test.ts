import prisma from '../../../../../../config/prisma_client';
import { findNoteById } from '../data/get.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        notes: {
            findFirst: jest.fn(),
        },
    },
}));

const NOTE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

type FindNoteByIdResult = Awaited<ReturnType<typeof findNoteById>>;

const mockedNotesFindFirst = prisma.notes.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<FindNoteByIdResult>
>;

describe('notes get repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('findNoteById busca la nota por id validando workspace del caso con select mínimo', async () => {
        const foundNote: FindNoteByIdResult = {
            id: NOTE_ID,
            title: 'Nota inicial',
            content: 'Contenido de la nota',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedNotesFindFirst.mockResolvedValue(foundNote);

        const result = await findNoteById(NOTE_ID, WORKSPACE_ID);

        expect(mockedNotesFindFirst).toHaveBeenCalledWith({
            where: {
                id: NOTE_ID,
                case: {
                    workspace_id: WORKSPACE_ID,
                },
            },
            select: {
                id: true,
                title: true,
                content: true,
                created_at: true,
            },
        });

        expect(result).toEqual(foundNote);
    });

    it('findNoteById retorna null cuando la nota no existe en el workspace', async () => {
        mockedNotesFindFirst.mockResolvedValue(null);

        const result = await findNoteById(NOTE_ID, WORKSPACE_ID);

        expect(mockedNotesFindFirst).toHaveBeenCalledWith({
            where: {
                id: NOTE_ID,
                case: {
                    workspace_id: WORKSPACE_ID,
                },
            },
            select: {
                id: true,
                title: true,
                content: true,
                created_at: true,
            },
        });

        expect(result).toBeNull();
    });
});