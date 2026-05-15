import prisma from '../../../../../../config/prisma_client';
import { createNote, findCaseById } from '../data/create.repository';
import type { CreateRequest } from '../domain/create.payload';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        notes: {
            create: jest.fn(),
        },
        cases: {
            findFirst: jest.fn(),
        },
    },
}));

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const NOTE_ID = '550e8400-e29b-41d4-a716-446655440020';

type CreateNoteResult = Awaited<ReturnType<typeof createNote>>;
type FindCaseByIdResult = Awaited<ReturnType<typeof findCaseById>>;

const mockedNotesCreate = prisma.notes.create as unknown as jest.MockedFunction<
    (args: unknown) => Promise<CreateNoteResult>
>;

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<FindCaseByIdResult>
>;

describe('notes create repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('createNote crea una nota asociada al caso', async () => {
        const request: CreateRequest = {
            title: 'Nota inicial',
            content: 'Contenido de la nota',
        };

        const createdNote: CreateNoteResult = {
            id: NOTE_ID,
            case_id: CASE_ID,
            title: request.title ?? null,
            content: request.content,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedNotesCreate.mockResolvedValue(createdNote);

        const result = await createNote(request, CASE_ID);

        expect(mockedNotesCreate).toHaveBeenCalledWith({
            data: {
                title: 'Nota inicial',
                content: 'Contenido de la nota',
                case_id: CASE_ID,
            },
        });

        expect(result).toEqual(createdNote);
    });

    it('createNote permite title undefined y conserva el contrato del payload', async () => {
        const request: CreateRequest = {
            content: 'Contenido sin título',
        };

        const createdNote: CreateNoteResult = {
            id: NOTE_ID,
            case_id: CASE_ID,
            title: null,
            content: request.content,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedNotesCreate.mockResolvedValue(createdNote);

        const result = await createNote(request, CASE_ID);

        expect(mockedNotesCreate).toHaveBeenCalledWith({
            data: {
                title: undefined,
                content: 'Contenido sin título',
                case_id: CASE_ID,
            },
        });

        expect(result).toEqual(createdNote);
    });

    it('findCaseById busca caso por id y workspace_id con select mínimo', async () => {
        const foundCase: FindCaseByIdResult = {
            id: CASE_ID,
            workspace_id: WORKSPACE_ID,
        };

        mockedCasesFindFirst.mockResolvedValue(foundCase);

        const result = await findCaseById(CASE_ID, WORKSPACE_ID);

        expect(mockedCasesFindFirst).toHaveBeenCalledWith({
            where: {
                id: CASE_ID,
                workspace_id: WORKSPACE_ID,
            },
            select: {
                id: true,
                workspace_id: true,
            },
        });

        expect(result).toEqual(foundCase);
    });

    it('findCaseById retorna null cuando el caso no existe en el workspace', async () => {
        mockedCasesFindFirst.mockResolvedValue(null);

        const result = await findCaseById(CASE_ID, WORKSPACE_ID);

        expect(mockedCasesFindFirst).toHaveBeenCalledWith({
            where: {
                id: CASE_ID,
                workspace_id: WORKSPACE_ID,
            },
            select: {
                id: true,
                workspace_id: true,
            },
        });

        expect(result).toBeNull();
    });
});