import { CASES_SHARED_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { createNote, findCaseById } from '../data/create.repository';
import type { CreateRequest } from '../domain/create.payload';
import { createService } from '../presentation/create.service';

jest.mock('../data/create.repository', () => ({
    createNote: jest.fn(),
    findCaseById: jest.fn(),
}));

const mockedCreateNote = jest.mocked(createNote);
const mockedFindCaseById = jest.mocked(findCaseById);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

type FindCaseByIdResult = Awaited<ReturnType<typeof findCaseById>>;

function buildRequest(overrides: Partial<CreateRequest> = {}): CreateRequest {
    return {
        title: 'Nota inicial',
        content: 'Contenido de la nota',
        ...overrides,
    };
}

describe('notes create service', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea la nota cuando el caso pertenece al workspace', async () => {
        const request = buildRequest();

        const foundCase: FindCaseByIdResult = {
            id: CASE_ID,
            workspace_id: WORKSPACE_ID,
        };

        const createdNote: Awaited<ReturnType<typeof createNote>> = {
            id: '550e8400-e29b-41d4-a716-446655440020',
            case_id: CASE_ID,
            title: request.title ?? null,
            content: request.content,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindCaseById.mockResolvedValue(foundCase);
        mockedCreateNote.mockResolvedValue(createdNote);

        await expect(createService(CASE_ID, request, WORKSPACE_ID)).resolves.toBeUndefined();

        expect(mockedFindCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedCreateNote).toHaveBeenCalledWith(request, CASE_ID);
    });
    it('lanza AppError 404 cuando el caso no existe en el workspace', async () => {
        const request = buildRequest();

        mockedFindCaseById.mockResolvedValue(null);

        await expect(createService(CASE_ID, request, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_SHARED_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedFindCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedCreateNote).not.toHaveBeenCalled();
    });

    it('propaga errores inesperados de createNote', async () => {
        const request = buildRequest();

        mockedFindCaseById.mockResolvedValue({
            id: CASE_ID,
            workspace_id: WORKSPACE_ID,
        });

        mockedCreateNote.mockRejectedValue(new Error('database failed'));

        await expect(createService(CASE_ID, request, WORKSPACE_ID)).rejects.toThrow(
            'database failed',
        );

        expect(mockedCreateNote).toHaveBeenCalledWith(request, CASE_ID);
    });
});