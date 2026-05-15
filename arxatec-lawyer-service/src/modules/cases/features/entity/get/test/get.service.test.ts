import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CaseEntity, CaseEntityWithReferences } from '../../../../../../types';
import { ENTITY_ROLES } from '../../../../../../types';
import type { GetPayload } from '../domain/get.payload';
import {
    getCaseEntityById,
    validateCaseBelongsToWorkspace,
} from '../data/get.repository';
import { toEntityWithReferences } from '../utils';
import { getService } from '../presentation/get.service';

jest.mock('../data/get.repository', () => ({
    getCaseEntityById: jest.fn(),
    validateCaseBelongsToWorkspace: jest.fn(),
}));

jest.mock('../utils', () => ({
    toEntityWithReferences: jest.fn(),
}));

const mockedValidateCaseBelongsToWorkspace = jest.mocked(validateCaseBelongsToWorkspace);
const mockedGetCaseEntityById = jest.mocked(getCaseEntityById);
const mockedToEntityWithReferences = jest.mocked(toEntityWithReferences);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440101';

function buildPayload(): GetPayload {
    return {
        case_id: CASE_ID,
        entity_id: ENTITY_ID,
    };
}

function buildEntity(): CaseEntity {
    return {
        id: ENTITY_ID,
        case_id: CASE_ID,
        workspace_id: WORKSPACE_ID,
        name: 'Juan Pérez',
        description: 'Persona mencionada en el expediente.',
        alias: ['JP'],
        rol: ENTITY_ROLES[0],
        reference_file_ids: [FILE_ID],
        reference_pages: [4],
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-02T00:00:00.000Z'),
    };
}

function buildEntityWithReferences(entity: CaseEntity): CaseEntityWithReferences {
    return {
        ...entity,
        references: [
            {
                file_id: FILE_ID,
                page: 4,
            },
        ],
    };
}

describe('getService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna la entidad con references cuando el caso y la entidad existen', async () => {
        const payload = buildPayload();
        const entity = buildEntity();
        const entityWithReferences = buildEntityWithReferences(entity);

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedGetCaseEntityById.mockResolvedValue(entity);
        mockedToEntityWithReferences.mockReturnValue(entityWithReferences);

        const result = await getService(payload, WORKSPACE_ID);

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedGetCaseEntityById).toHaveBeenCalledTimes(1);
        expect(mockedGetCaseEntityById).toHaveBeenCalledWith(
            ENTITY_ID,
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedToEntityWithReferences).toHaveBeenCalledTimes(1);
        expect(mockedToEntityWithReferences).toHaveBeenCalledWith(entity);

        expect(result).toEqual(entityWithReferences);
    });

    it('lanza AppError 404 cuando el caso no pertenece al workspace', async () => {
        const payload = buildPayload();
        const entity = buildEntity();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(false);
        mockedGetCaseEntityById.mockResolvedValue(entity);

        await expect(getService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedToEntityWithReferences).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando la entidad no existe', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedGetCaseEntityById.mockResolvedValue(null);

        await expect(getService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_ENTITY_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedToEntityWithReferences).not.toHaveBeenCalled();
    });
});