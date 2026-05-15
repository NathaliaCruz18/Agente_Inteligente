import prisma from '../../../../../../config/prisma_client';
import { findNoteById, updateNote } from '../data/update.repository';
import type { UpdateRequest } from '../domain/update.payload';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        notes: {
            findFirst: jest.fn(),
            update: jest.fn(),
        },
    },
}));

const NOTE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

type FindNoteByIdResult = Awaited<ReturnType<typeof findNoteById>>;
type UpdateNoteResult = Awaited<ReturnType<typeof updateNote>>;

const mockedNotesFindFirst = prisma.notes.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<FindNoteByIdResult>
>;

const mockedNotesUpdate = prisma.notes.update as unknown as jest.MockedFunction<
    (args: unknown) => Promise<UpdateNoteResult>
>;

describe('notes update repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('findNoteById busca nota por id dentro del workspace con select mínimo', async () => {
        const foundNote: FindNoteByIdResult = {
            id: NOTE_ID,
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
            },
        });

        expect(result).toEqual(foundNote);
    });

    it('updateNote actualiza title y content por id', async () => {
        const request: UpdateRequest = {
            title: 'Nota actualizada',
            content: 'Contenido actualizado',
        };

        const updatedNote: UpdateNoteResult = {
            id: NOTE_ID,
            case_id: CASE_ID,
            title: 'Nota actualizada',
            content: 'Contenido actualizado',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedNotesUpdate.mockResolvedValue(updatedNote);

        const result = await updateNote(request, NOTE_ID);

        expect(mockedNotesUpdate).toHaveBeenCalledWith({
            where: { id: NOTE_ID },
            data: {
                title: 'Nota actualizada',
                content: 'Contenido actualizado',
            },
        });

        expect(result).toEqual(updatedNote);
    });

    it('updateNote permite title undefined y mantiene el contrato real del repository', async () => {
        const request: UpdateRequest = {
            content: 'Solo contenido actualizado',
        };

        const updatedNote: UpdateNoteResult = {
            id: NOTE_ID,
            case_id: CASE_ID,
            title: null,
            content: 'Solo contenido actualizado',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedNotesUpdate.mockResolvedValue(updatedNote);

        const result = await updateNote(request, NOTE_ID);

        expect(mockedNotesUpdate).toHaveBeenCalledWith({
            where: { id: NOTE_ID },
            data: {
                title: undefined,
                content: 'Solo contenido actualizado',
            },
        });

        expect(result).toEqual(updatedNote);
    });
});