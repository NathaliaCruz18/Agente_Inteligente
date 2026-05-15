import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ENTITY_ROLES } from '../../../../../../types';
import type { CreatePayload } from '../domain/create.payload';
import { createService } from '../presentation/create.service';
import {
    createCaseEntity,
    validateCaseBelongsToWorkspace,
    validateCaseEntityName,
    validateFilesBelongToCase,
} from '../data/create.repository';

jest.mock('../data/create.repository', () => ({
    createCaseEntity: jest.fn(),
    validateCaseBelongsToWorkspace: jest.fn(),
    validateCaseEntityName: jest.fn(),
    validateFilesBelongToCase: jest.fn(),
}));

const mockedValidateCaseBelongsToWorkspace = jest.mocked(validateCaseBelongsToWorkspace);
const mockedValidateCaseEntityName = jest.mocked(validateCaseEntityName);
const mockedValidateFilesBelongToCase = jest.mocked(validateFilesBelongToCase);
const mockedCreateCaseEntity = jest.mocked(createCaseEntity);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440001';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440002';

function createPayload(overrides: Partial<CreatePayload> = {}): CreatePayload {
    return {
        case_id: CASE_ID,
        name: 'Juan Pérez',
        description: 'Persona mencionada en el expediente.',
        alias: ['JP'],
        rol: ENTITY_ROLES[0],
        references: [],
        ...overrides,
    };
}

describe('createService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea una entidad cuando el caso existe, el nombre no está duplicado y los archivos son válidos', async () => {
        const payload = createPayload({
            references: [
                { file_id: FILE_ID_ONE, page: 2 },
                { file_id: FILE_ID_ONE, page: 2 },
                { file_id: FILE_ID_TWO },
            ],
        });

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityName.mockResolvedValue(false);
        mockedValidateFilesBelongToCase.mockResolvedValue(true);
        mockedCreateCaseEntity.mockResolvedValue();

        await createService(payload, WORKSPACE_ID);

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedValidateCaseEntityName).toHaveBeenCalledWith(
            'Juan Pérez',
            CASE_ID,
            WORKSPACE_ID,
        );
        expect(mockedValidateFilesBelongToCase).toHaveBeenCalledWith(
            [FILE_ID_ONE, FILE_ID_TWO],
            CASE_ID,
            WORKSPACE_ID,
        );
        expect(mockedCreateCaseEntity).toHaveBeenCalledWith(
            {
                case_id: CASE_ID,
                name: 'Juan Pérez',
                description: 'Persona mencionada en el expediente.',
                alias: ['JP'],
                rol: ENTITY_ROLES[0],
                reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
                reference_pages: [2, 0],
            },
            WORKSPACE_ID,
        );
    });

    it('lanza AppError 404 cuando el caso no pertenece al workspace', async () => {
        const payload = createPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(false);

        await expect(createService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedValidateCaseEntityName).not.toHaveBeenCalled();
        expect(mockedValidateFilesBelongToCase).not.toHaveBeenCalled();
        expect(mockedCreateCaseEntity).not.toHaveBeenCalled();
    });

    it('lanza AppError 409 cuando ya existe una entidad con el mismo nombre', async () => {
        const payload = createPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityName.mockResolvedValue(true);

        await expect(createService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_ENTITY_NAME_ALREADY_EXISTS,
            statusCode: HttpStatusCodes.CONFLICT.code,
        } satisfies Partial<AppError>);

        expect(mockedValidateFilesBelongToCase).not.toHaveBeenCalled();
        expect(mockedCreateCaseEntity).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando alguna referencia apunta a un archivo inválido', async () => {
        const payload = createPayload({
            references: [{ file_id: FILE_ID_ONE, page: 5 }],
        });

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityName.mockResolvedValue(false);
        mockedValidateFilesBelongToCase.mockResolvedValue(false);

        await expect(createService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.REFERENCE_FILE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedCreateCaseEntity).not.toHaveBeenCalled();
    });

    it('usa alias vacío cuando el payload no trae alias', async () => {
        const payload = createPayload({
            alias: [],
        });

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityName.mockResolvedValue(false);
        mockedValidateFilesBelongToCase.mockResolvedValue(true);
        mockedCreateCaseEntity.mockResolvedValue();

        await createService(payload, WORKSPACE_ID);

        expect(mockedCreateCaseEntity).toHaveBeenCalledWith(
            expect.objectContaining({
                alias: [],
            }),
            WORKSPACE_ID,
        );
    });
});