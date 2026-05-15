import { AppError, Pagination } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CaseEntity } from '../../../../../../types';
import { ENTITY_ROLES } from '../../../../../../types';
import type { CaseEntityGetListResponse, GetListPayload } from '../domain/get_list.payload';
import {
  countCaseEntities,
  findCaseEntities,
  getFileNamesByIds,
} from '../data/get_list.repository';
import { resolveCaseId } from '../../../../shared/data/shared.repository';
import { mapEntityWithReferences } from '../utils';
import { getListService } from '../presentation/get_list.service';

jest.mock('../../../../shared/data/shared.repository', () => ({
  resolveCaseId: jest.fn(),
}));

jest.mock('../data/get_list.repository', () => ({
  countCaseEntities: jest.fn(),
  findCaseEntities: jest.fn(),
  getFileNamesByIds: jest.fn(),
}));

jest.mock('../utils', () => ({
  mapEntityWithReferences: jest.fn(),
}));

jest.mock('../../../../../../utils', () => {
  const actualUtils =
    jest.requireActual<typeof import('../../../../../../utils')>('../../../../../../utils');

  return {
    ...actualUtils,
    Pagination: {
      getPaginationParams: jest.fn(),
      buildPaginationMeta: jest.fn(),
    },
  };
});

const mockedResolveCaseId = jest.mocked(resolveCaseId);
const mockedCountCaseEntities = jest.mocked(countCaseEntities);
const mockedFindCaseEntities = jest.mocked(findCaseEntities);
const mockedGetFileNamesByIds = jest.mocked(getFileNamesByIds);
const mockedMapEntityWithReferences = jest.mocked(mapEntityWithReferences);
const mockedGetPaginationParams = jest.mocked(Pagination.getPaginationParams);
const mockedBuildPaginationMeta = jest.mocked(Pagination.buildPaginationMeta);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440101';

function buildPayload(overrides: Partial<GetListPayload> = {}): GetListPayload {
  return {
    case_id: CASE_ID,
    ...overrides,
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
    reference_pages: [3],
    created_at: new Date('2026-01-01T00:00:00.000Z'),
    updated_at: new Date('2026-01-02T00:00:00.000Z'),
  };
}

describe('getListService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna entidades mapeadas y paginación', async () => {
    const payload = buildPayload({
      page: 2,
      limit: 5,
      search: 'Juan',
    });

    const rawEntity = buildEntity();

    const mappedEntity = {
      id: rawEntity.id,
      case_id: rawEntity.case_id,
      workspace_id: rawEntity.workspace_id,
      name: rawEntity.name,
      description: rawEntity.description,
      alias: rawEntity.alias,
      rol: rawEntity.rol,
      created_at: rawEntity.created_at,
      updated_at: rawEntity.updated_at,
      references: [
        {
          file_id: FILE_ID,
          file_name: 'demanda.pdf',
          page: 3,
        },
      ],
    };

    const fileNamesById = new Map<string, string>([[FILE_ID, 'demanda.pdf']]);

    const pagination = {
      total: 1,
      total_pages: 1,
      page: 2,
      limit: 5,
      has_next_page: false,
      has_prev_page: true,
    };

    mockedResolveCaseId.mockResolvedValue(CASE_ID);
    mockedGetPaginationParams.mockReturnValue({
      page: 2,
      limit: 5,
      skip: 5,
    });
    mockedCountCaseEntities.mockResolvedValue(1);
    mockedFindCaseEntities.mockResolvedValue([rawEntity]);
    mockedGetFileNamesByIds.mockResolvedValue(fileNamesById);
    mockedMapEntityWithReferences.mockReturnValue(mappedEntity);
    mockedBuildPaginationMeta.mockReturnValue(pagination);

    const result = await getListService(payload, WORKSPACE_ID);

    expect(mockedResolveCaseId).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
    expect(mockedGetPaginationParams).toHaveBeenCalledWith(payload);

    expect(mockedCountCaseEntities).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID, {
      search: 'Juan',
    });

    expect(mockedFindCaseEntities).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID, 5, 5, {
      search: 'Juan',
    });

    expect(mockedGetFileNamesByIds).toHaveBeenCalledWith([FILE_ID]);

    expect(mockedMapEntityWithReferences).toHaveBeenCalledWith(rawEntity, fileNamesById);

    expect(mockedBuildPaginationMeta).toHaveBeenCalledWith(1, 2, 5);

    expect(result).toEqual({
      entities: [mappedEntity],
      pagination,
    } satisfies CaseEntityGetListResponse);
  });

  it('lanza AppError 404 cuando el caso no existe o no pertenece al workspace', async () => {
    const payload = buildPayload();

    mockedResolveCaseId.mockResolvedValue(null);

    await expect(getListService(payload, WORKSPACE_ID)).rejects.toMatchObject({
      message: CASE_ENTITY_MESSAGES.CASE_NOT_FOUND,
      statusCode: HttpStatusCodes.NOT_FOUND.code,
    } satisfies Partial<AppError>);

    expect(mockedResolveCaseId).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
    expect(mockedGetPaginationParams).not.toHaveBeenCalled();
    expect(mockedCountCaseEntities).not.toHaveBeenCalled();
    expect(mockedFindCaseEntities).not.toHaveBeenCalled();
    expect(mockedGetFileNamesByIds).not.toHaveBeenCalled();
    expect(mockedMapEntityWithReferences).not.toHaveBeenCalled();
  });

  it('envía array vacío a getFileNamesByIds cuando no hay entidades', async () => {
    const payload = buildPayload();

    const pagination = {
      total: 0,
      total_pages: 0,
      page: 1,
      limit: 10,
      has_next_page: false,
      has_prev_page: false,
    };

    mockedResolveCaseId.mockResolvedValue(CASE_ID);
    mockedGetPaginationParams.mockReturnValue({
      page: 1,
      limit: 10,
      skip: 0,
    });
    mockedCountCaseEntities.mockResolvedValue(0);
    mockedFindCaseEntities.mockResolvedValue([]);
    mockedGetFileNamesByIds.mockResolvedValue(new Map<string, string>());
    mockedBuildPaginationMeta.mockReturnValue(pagination);

    const result = await getListService(payload, WORKSPACE_ID);

    expect(mockedGetFileNamesByIds).toHaveBeenCalledWith([]);
    expect(mockedMapEntityWithReferences).not.toHaveBeenCalled();

    expect(result).toEqual({
      entities: [],
      pagination,
    });
  });
});
