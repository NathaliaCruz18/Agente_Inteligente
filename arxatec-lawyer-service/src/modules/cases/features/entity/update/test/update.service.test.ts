import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { ENTITY_ROLES } from '../../../../../../types';
import type { UpdatePayload } from '../domain/update.payload';
import {
    updateCaseEntityForWorkspaceAndCase,
    validateCaseBelongsToWorkspace,
    validateCaseEntityExists,
    validateCaseEntityNameExists,
    validateFilesBelongToCase,
} from '../data/update.repository';
import { normalizeReferences } from '../utils';
import { updateService } from '../presentation/update.service';

jest.mock('../data/update.repository', () => ({
    updateCaseEntityForWorkspaceAndCase: jest.fn(),
    validateCaseBelongsToWorkspace: jest.fn(),
    validateCaseEntityExists: jest.fn(),
    validateCaseEntityNameExists: jest.fn(),
    validateFilesBelongToCase: jest.fn(),
}));

jest.mock('../utils', () => ({
    normalizeReferences: jest.fn(),
}));

const mockedValidateCaseBelongsToWorkspace = jest.mocked(validateCaseBelongsToWorkspace);
const mockedValidateCaseEntityExists = jest.mocked(validateCaseEntityExists);
const mockedValidateCaseEntityNameExists = jest.mocked(validateCaseEntityNameExists);
const mockedValidateFilesBelongToCase = jest.mocked(validateFilesBelongToCase);
const mockedUpdateCaseEntityForWorkspaceAndCase = jest.mocked(updateCaseEntityForWorkspaceAndCase);
const mockedNormalizeReferences = jest.mocked(normalizeReferences);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440101';

function buildPayload(overrides: Partial<UpdatePayload> = {}): UpdatePayload {
    return {
        case_id: CASE_ID,
        entity_id: ENTITY_ID,
        name: ' Juan Pérez actualizado ',
        description: ' Descripción actualizada ',
        alias: [' JP ', 'Demandante'],
        rol: ENTITY_ROLES[0],
        references: [
            {
                file_id: FILE_ID,
                page: 4,
            },
        ],
        ...overrides,
    };
}

describe('updateService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza la entidad cuando el caso, entidad, nombre y archivos son válidos', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityExists.mockResolvedValue(true);
        mockedValidateCaseEntityNameExists.mockResolvedValue(false);
        mockedNormalizeReferences.mockReturnValue({
            reference_file_ids: [FILE_ID],
            reference_pages: [4],
        });
        mockedValidateFilesBelongToCase.mockResolvedValue(true);
        mockedUpdateCaseEntityForWorkspaceAndCase.mockResolvedValue(1);

        await updateService(payload, WORKSPACE_ID);

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedValidateCaseEntityExists).toHaveBeenCalledWith(
            ENTITY_ID,
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedValidateCaseEntityNameExists).toHaveBeenCalledWith(
            'Juan Pérez actualizado',
            CASE_ID,
            WORKSPACE_ID,
            ENTITY_ID,
        );

        expect(mockedNormalizeReferences).toHaveBeenCalledWith(payload);

        expect(mockedValidateFilesBelongToCase).toHaveBeenCalledWith(
            [FILE_ID],
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedUpdateCaseEntityForWorkspaceAndCase).toHaveBeenCalledWith(
            ENTITY_ID,
            WORKSPACE_ID,
            CASE_ID,
            {
                name: 'Juan Pérez actualizado',
                description: 'Descripción actualizada',
                alias: ['JP', 'Demandante'],
                rol: ENTITY_ROLES[0],
                reference_file_ids: [FILE_ID],
                reference_pages: [4],
            },
        );
    });

    it('lanza AppError 404 cuando el caso no pertenece al workspace', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(false);

        await expect(updateService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedValidateCaseEntityExists).not.toHaveBeenCalled();
        expect(mockedUpdateCaseEntityForWorkspaceAndCase).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando la entidad no existe', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityExists.mockResolvedValue(false);

        await expect(updateService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_ENTITY_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedValidateCaseEntityNameExists).not.toHaveBeenCalled();
        expect(mockedUpdateCaseEntityForWorkspaceAndCase).not.toHaveBeenCalled();
    });

    it('lanza AppError 409 cuando ya existe otra entidad con el mismo nombre', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityExists.mockResolvedValue(true);
        mockedValidateCaseEntityNameExists.mockResolvedValue(true);

        await expect(updateService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_ENTITY_NAME_ALREADY_EXISTS,
            statusCode: HttpStatusCodes.CONFLICT.code,
        } satisfies Partial<AppError>);

        expect(mockedNormalizeReferences).not.toHaveBeenCalled();
        expect(mockedUpdateCaseEntityForWorkspaceAndCase).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando alguna referencia apunta a un archivo inválido', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityExists.mockResolvedValue(true);
        mockedValidateCaseEntityNameExists.mockResolvedValue(false);
        mockedNormalizeReferences.mockReturnValue({
            reference_file_ids: [FILE_ID],
            reference_pages: [4],
        });
        mockedValidateFilesBelongToCase.mockResolvedValue(false);

        await expect(updateService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.REFERENCE_FILE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedUpdateCaseEntityForWorkspaceAndCase).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando updateMany no actualiza ninguna fila', async () => {
        const payload = buildPayload({
            references: [],
        });

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityExists.mockResolvedValue(true);
        mockedValidateCaseEntityNameExists.mockResolvedValue(false);
        mockedNormalizeReferences.mockReturnValue({
            reference_file_ids: [],
            reference_pages: [],
        });
        mockedValidateFilesBelongToCase.mockResolvedValue(true);
        mockedUpdateCaseEntityForWorkspaceAndCase.mockResolvedValue(0);

        await expect(updateService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_ENTITY_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);
    });

    it('actualiza solo los campos enviados y no valida nombre ni archivos si no corresponden', async () => {
        const payload: UpdatePayload = {
            case_id: CASE_ID,
            entity_id: ENTITY_ID,
            description: ' Nueva descripción ',
        };

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateCaseEntityExists.mockResolvedValue(true);
        mockedUpdateCaseEntityForWorkspaceAndCase.mockResolvedValue(1);

        await updateService(payload, WORKSPACE_ID);

        expect(mockedValidateCaseEntityNameExists).not.toHaveBeenCalled();
        expect(mockedNormalizeReferences).not.toHaveBeenCalled();
        expect(mockedValidateFilesBelongToCase).not.toHaveBeenCalled();

        expect(mockedUpdateCaseEntityForWorkspaceAndCase).toHaveBeenCalledWith(
            ENTITY_ID,
            WORKSPACE_ID,
            CASE_ID,
            {
                description: 'Nueva descripción',
            },
        );
    });
});