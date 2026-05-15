import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CaseEntity } from '../../../../../../types';
import { ENTITY_ROLES } from '../../../../../../types';
import type { DetectSyncPayload } from '../domain/detect_sync.payload';
import {
    getCaseWorkspaceId,
    listCaseEntities,
    upsertCaseEntitiesMerge,
    validateFileBelongsToCase,
} from '../data/detect_sync.repository';
import { detectSyncService } from '../presentation/detect_sync.service';

jest.mock('../data/detect_sync.repository', () => ({
    getCaseWorkspaceId: jest.fn(),
    listCaseEntities: jest.fn(),
    upsertCaseEntitiesMerge: jest.fn(),
    validateFileBelongsToCase: jest.fn(),
}));

const mockedGetCaseWorkspaceId = jest.mocked(getCaseWorkspaceId);
const mockedValidateFileBelongsToCase = jest.mocked(validateFileBelongsToCase);
const mockedUpsertCaseEntitiesMerge = jest.mocked(upsertCaseEntitiesMerge);
const mockedListCaseEntities = jest.mocked(listCaseEntities);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const OTHER_WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440011';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440101';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440102';

function buildPayload(overrides: Partial<DetectSyncPayload> = {}): DetectSyncPayload {
    return {
        case_id: CASE_ID,
        entities: [
            {
                name: 'Juan Pérez',
                description: 'Demandante principal',
                alias: ['JP'],
                rol: ENTITY_ROLES[0],
                references: [
                    {
                        file_id: FILE_ID_ONE,
                        page: 3,
                    },
                ],
            },
        ],
        ...overrides,
    };
}

function buildEntity(): CaseEntity {
    return {
        id: '550e8400-e29b-41d4-a716-446655440001',
        case_id: CASE_ID,
        workspace_id: WORKSPACE_ID,
        name: 'Juan Pérez',
        description: 'Demandante principal',
        alias: ['JP'],
        rol: ENTITY_ROLES[0],
        reference_file_ids: [FILE_ID_ONE],
        reference_pages: [3],
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-02T00:00:00.000Z'),
    };
}

describe('detectSyncService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('sincroniza entidades detectadas usando references', async () => {
        const payload = buildPayload();

        mockedGetCaseWorkspaceId.mockResolvedValue({
            workspace_id: WORKSPACE_ID,
        });
        mockedUpsertCaseEntitiesMerge.mockResolvedValue();
        mockedListCaseEntities.mockResolvedValue([buildEntity()]);

        await detectSyncService(payload);

        expect(mockedGetCaseWorkspaceId).toHaveBeenCalledWith(CASE_ID);
        expect(mockedValidateFileBelongsToCase).not.toHaveBeenCalled();

        expect(mockedUpsertCaseEntitiesMerge).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID, [
            {
                name: 'Juan Pérez',
                description: 'Demandante principal',
                alias: ['JP'],
                rol: ENTITY_ROLES[0],
                reference_file_ids: [FILE_ID_ONE],
                reference_pages: [3],
            },
        ]);

        expect(mockedListCaseEntities).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
    });

    it('usa reference_file_ids/reference_pages cuando vienen pares válidos y no usa references', async () => {
        const payload = buildPayload({
            entities: [
                {
                    name: 'Juan Pérez',
                    description: 'Demandante principal',
                    alias: ['JP'],
                    rol: ENTITY_ROLES[0],
                    references: [
                        {
                            file_id: FILE_ID_TWO,
                            page: 9,
                        },
                    ],
                    reference_file_ids: [FILE_ID_ONE],
                    reference_pages: [4],
                },
            ],
        });

        mockedGetCaseWorkspaceId.mockResolvedValue({
            workspace_id: WORKSPACE_ID,
        });
        mockedUpsertCaseEntitiesMerge.mockResolvedValue();
        mockedListCaseEntities.mockResolvedValue([]);

        await detectSyncService(payload);

        expect(mockedUpsertCaseEntitiesMerge).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID, [
            {
                name: 'Juan Pérez',
                description: 'Demandante principal',
                alias: ['JP'],
                rol: ENTITY_ROLES[0],
                reference_file_ids: [FILE_ID_ONE],
                reference_pages: [4],
            },
        ]);
    });

    it('usa references como fallback cuando reference_file_ids/reference_pages no forman pares válidos', async () => {
        const payload = buildPayload({
            entities: [
                {
                    name: 'Juan Pérez',
                    description: 'Demandante principal',
                    alias: [],
                    rol: ENTITY_ROLES[0],
                    references: [
                        {
                            file_id: FILE_ID_TWO,
                            page: 7,
                        },
                    ],
                    reference_file_ids: [FILE_ID_ONE],
                    reference_pages: [],
                },
            ],
        });

        mockedGetCaseWorkspaceId.mockResolvedValue({
            workspace_id: WORKSPACE_ID,
        });
        mockedUpsertCaseEntitiesMerge.mockResolvedValue();
        mockedListCaseEntities.mockResolvedValue([]);

        await detectSyncService(payload);

        expect(mockedUpsertCaseEntitiesMerge).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID, [
            {
                name: 'Juan Pérez',
                description: 'Demandante principal',
                alias: [],
                rol: ENTITY_ROLES[0],
                reference_file_ids: [FILE_ID_TWO],
                reference_pages: [7],
            },
        ]);
    });

    it('omite references sin page válido antes de enviar al repository', async () => {
        const payload = buildPayload({
            entities: [
                {
                    name: 'Juan Pérez',
                    description: 'Demandante principal',
                    alias: [],
                    rol: ENTITY_ROLES[0],
                    references: [
                        {
                            file_id: FILE_ID_ONE,
                            page: 3,
                        },
                        {
                            file_id: FILE_ID_TWO,
                        },
                    ],
                },
            ],
        });

        mockedGetCaseWorkspaceId.mockResolvedValue({
            workspace_id: WORKSPACE_ID,
        });
        mockedUpsertCaseEntitiesMerge.mockResolvedValue();
        mockedListCaseEntities.mockResolvedValue([]);

        await detectSyncService(payload);

        expect(mockedUpsertCaseEntitiesMerge).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID, [
            {
                name: 'Juan Pérez',
                description: 'Demandante principal',
                alias: [],
                rol: ENTITY_ROLES[0],
                reference_file_ids: [FILE_ID_ONE],
                reference_pages: [3],
            },
        ]);
    });

    it('valida file_id cuando el payload lo incluye', async () => {
        const payload = buildPayload({
            file_id: FILE_ID_ONE,
        });

        mockedGetCaseWorkspaceId.mockResolvedValue({
            workspace_id: WORKSPACE_ID,
        });
        mockedValidateFileBelongsToCase.mockResolvedValue(true);
        mockedUpsertCaseEntitiesMerge.mockResolvedValue();
        mockedListCaseEntities.mockResolvedValue([]);

        await detectSyncService(payload);

        expect(mockedValidateFileBelongsToCase).toHaveBeenCalledWith(
            FILE_ID_ONE,
            CASE_ID,
            WORKSPACE_ID,
        );
        expect(mockedUpsertCaseEntitiesMerge).toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando el caso no existe', async () => {
        const payload = buildPayload();

        mockedGetCaseWorkspaceId.mockResolvedValue(null);

        await expect(detectSyncService(payload)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedValidateFileBelongsToCase).not.toHaveBeenCalled();
        expect(mockedUpsertCaseEntitiesMerge).not.toHaveBeenCalled();
        expect(mockedListCaseEntities).not.toHaveBeenCalled();
    });

    it('lanza AppError 403 cuando workspace_id no coincide con el workspace real del caso', async () => {
        const payload = buildPayload({
            workspace_id: OTHER_WORKSPACE_ID,
        });

        mockedGetCaseWorkspaceId.mockResolvedValue({
            workspace_id: WORKSPACE_ID,
        });

        await expect(detectSyncService(payload)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_ENTITY_WORKSPACE_MISMATCH,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        } satisfies Partial<AppError>);

        expect(mockedValidateFileBelongsToCase).not.toHaveBeenCalled();
        expect(mockedUpsertCaseEntitiesMerge).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando file_id no pertenece al caso', async () => {
        const payload = buildPayload({
            file_id: FILE_ID_ONE,
        });

        mockedGetCaseWorkspaceId.mockResolvedValue({
            workspace_id: WORKSPACE_ID,
        });
        mockedValidateFileBelongsToCase.mockResolvedValue(false);

        await expect(detectSyncService(payload)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_ENTITY_SYNC_FILE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedUpsertCaseEntitiesMerge).not.toHaveBeenCalled();
        expect(mockedListCaseEntities).not.toHaveBeenCalled();
    });

    it('permite sincronizar payload sin entidades', async () => {
        const payload = buildPayload({
            entities: [],
        });

        mockedGetCaseWorkspaceId.mockResolvedValue({
            workspace_id: WORKSPACE_ID,
        });
        mockedUpsertCaseEntitiesMerge.mockResolvedValue();
        mockedListCaseEntities.mockResolvedValue([]);

        await detectSyncService(payload);

        expect(mockedUpsertCaseEntitiesMerge).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID, []);
        expect(mockedListCaseEntities).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
    });
});