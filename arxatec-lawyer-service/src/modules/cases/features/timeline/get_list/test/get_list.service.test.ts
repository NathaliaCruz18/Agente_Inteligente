import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CaseTimeline, PaginationMeta } from '../../../../../../types';
import { AppError, Pagination } from '../../../../../../utils';
import { resolveCaseId } from '../../../../shared/data/shared.repository';
import {
  countCaseTimeline,
  findCaseTimeline,
  getFileNamesByIds,
} from '../data/get_list.repository';
import type { GetListPayload } from '../domain/get_list.payload';
import { getListService } from '../presentation/get_list.service';

jest.mock('../../../../shared/data/shared.repository', () => ({
  resolveCaseId: jest.fn(),
}));

jest.mock('../data/get_list.repository', () => ({
  countCaseTimeline: jest.fn(),
  findCaseTimeline: jest.fn(),
  getFileNamesByIds: jest.fn(),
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
const mockedCountCaseTimeline = jest.mocked(countCaseTimeline);
const mockedFindCaseTimeline = jest.mocked(findCaseTimeline);
const mockedGetFileNamesByIds = jest.mocked(getFileNamesByIds);
const mockedGetPaginationParams = jest.mocked(Pagination.getPaginationParams);
const mockedBuildPaginationMeta = jest.mocked(Pagination.buildPaginationMeta);

const CASE_PUBLIC_OR_ID = '550e8400-e29b-41d4-a716-446655440000';
const RESOLVED_CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440003';
const SECOND_FILE_ID = '550e8400-e29b-41d4-a716-446655440004';

function buildPayload(overrides: Partial<GetListPayload> = {}): GetListPayload {
  return {
    case_id: CASE_PUBLIC_OR_ID,
    page: 2,
    limit: 10,
    ...overrides,
  };
}

function buildTimelineRow(overrides: Partial<CaseTimeline> = {}): CaseTimeline {
  return {
    id: '550e8400-e29b-41d4-a716-446655440010',
    case_id: RESOLVED_CASE_ID,
    workspace_id: WORKSPACE_ID,
    file_id: FILE_ID,
    date_iso: '2026-01-15',
    precision: 'day',
    title: 'Audiencia inicial',
    description: 'Se realizó la audiencia inicial.',
    participants: ['Juan Pérez', 'María López'],
    page: 5,
    evidence: 'Acta judicial',
    fingerprint: 'fingerprint-test',
    created_at: new Date('2026-01-01T00:00:00.000Z'),
    updated_at: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  };
}

function buildPaginationMeta(): PaginationMeta {
  return {
    total: 2,
    total_pages: 1,
    page: 2,
    limit: 10,
    has_next_page: false,
    has_prev_page: true,
  };
}

describe('getListService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna timeline paginado con file_name resuelto por file_id', async () => {
    const payload = buildPayload();
    const firstRow = buildTimelineRow({
      id: '550e8400-e29b-41d4-a716-446655440010',
      file_id: FILE_ID,
      title: 'Audiencia inicial',
    });
    const secondRow = buildTimelineRow({
      id: '550e8400-e29b-41d4-a716-446655440011',
      file_id: SECOND_FILE_ID,
      title: 'Presentación de escrito',
    });
    const pagination = buildPaginationMeta();

    mockedResolveCaseId.mockResolvedValue(RESOLVED_CASE_ID);
    mockedGetPaginationParams.mockReturnValue({
      page: 2,
      limit: 10,
      skip: 10,
    });
    mockedCountCaseTimeline.mockResolvedValue(2);
    mockedFindCaseTimeline.mockResolvedValue([firstRow, secondRow]);
    mockedGetFileNamesByIds.mockResolvedValue(
      new Map<string, string>([
        [FILE_ID, 'acta.pdf'],
        [SECOND_FILE_ID, 'escrito.pdf'],
      ]),
    );
    mockedBuildPaginationMeta.mockReturnValue(pagination);

    const result = await getListService(payload, WORKSPACE_ID);

    expect(mockedResolveCaseId).toHaveBeenCalledTimes(1);
    expect(mockedResolveCaseId).toHaveBeenCalledWith(CASE_PUBLIC_OR_ID, WORKSPACE_ID);

    expect(mockedGetPaginationParams).toHaveBeenCalledTimes(1);
    expect(mockedGetPaginationParams).toHaveBeenCalledWith(payload);

    expect(mockedCountCaseTimeline).toHaveBeenCalledTimes(1);
    expect(mockedCountCaseTimeline).toHaveBeenCalledWith(RESOLVED_CASE_ID, WORKSPACE_ID);

    expect(mockedFindCaseTimeline).toHaveBeenCalledTimes(1);
    expect(mockedFindCaseTimeline).toHaveBeenCalledWith(RESOLVED_CASE_ID, WORKSPACE_ID, 10, 10);

    expect(mockedGetFileNamesByIds).toHaveBeenCalledTimes(1);
    expect(mockedGetFileNamesByIds).toHaveBeenCalledWith([FILE_ID, SECOND_FILE_ID]);

    expect(mockedBuildPaginationMeta).toHaveBeenCalledTimes(1);
    expect(mockedBuildPaginationMeta).toHaveBeenCalledWith(2, 2, 10);

    expect(result).toEqual({
      timeline: [
        {
          ...firstRow,
          file_name: 'acta.pdf',
        },
        {
          ...secondRow,
          file_name: 'escrito.pdf',
        },
      ],
      pagination,
    });
  });

  it('lanza AppError 404 cuando resolveCaseId no encuentra el caso', async () => {
    const payload = buildPayload();

    mockedResolveCaseId.mockResolvedValue(null);

    const promise = getListService(payload, WORKSPACE_ID);

    await expect(promise).rejects.toBeInstanceOf(AppError);
    await expect(promise).rejects.toMatchObject({
      message: CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND,
      statusCode: HttpStatusCodes.NOT_FOUND.code,
    });

    expect(mockedResolveCaseId).toHaveBeenCalledTimes(1);
    expect(mockedResolveCaseId).toHaveBeenCalledWith(CASE_PUBLIC_OR_ID, WORKSPACE_ID);
    expect(mockedGetPaginationParams).not.toHaveBeenCalled();
    expect(mockedCountCaseTimeline).not.toHaveBeenCalled();
    expect(mockedFindCaseTimeline).not.toHaveBeenCalled();
    expect(mockedGetFileNamesByIds).not.toHaveBeenCalled();
    expect(mockedBuildPaginationMeta).not.toHaveBeenCalled();
  });

  it('envía lista vacía a getFileNamesByIds cuando los rows no tienen file_id', async () => {
    const payload = buildPayload();
    const rowWithoutFile = buildTimelineRow({
      file_id: null,
    });
    const pagination = buildPaginationMeta();

    mockedResolveCaseId.mockResolvedValue(RESOLVED_CASE_ID);
    mockedGetPaginationParams.mockReturnValue({
      page: 1,
      limit: 10,
      skip: 0,
    });
    mockedCountCaseTimeline.mockResolvedValue(1);
    mockedFindCaseTimeline.mockResolvedValue([rowWithoutFile]);
    mockedGetFileNamesByIds.mockResolvedValue(new Map<string, string>());
    mockedBuildPaginationMeta.mockReturnValue(pagination);

    const result = await getListService(payload, WORKSPACE_ID);

    expect(mockedGetFileNamesByIds).toHaveBeenCalledTimes(1);
    expect(mockedGetFileNamesByIds).toHaveBeenCalledWith([]);

    expect(result).toEqual({
      timeline: [
        {
          ...rowWithoutFile,
          file_name: '',
        },
      ],
      pagination,
    });
  });

  it('elimina file_id duplicados antes de consultar nombres de archivos', async () => {
    const payload = buildPayload();
    const firstRow = buildTimelineRow({
      id: '550e8400-e29b-41d4-a716-446655440010',
      file_id: FILE_ID,
    });
    const secondRow = buildTimelineRow({
      id: '550e8400-e29b-41d4-a716-446655440011',
      file_id: FILE_ID,
    });
    const pagination = buildPaginationMeta();

    mockedResolveCaseId.mockResolvedValue(RESOLVED_CASE_ID);
    mockedGetPaginationParams.mockReturnValue({
      page: 1,
      limit: 10,
      skip: 0,
    });
    mockedCountCaseTimeline.mockResolvedValue(2);
    mockedFindCaseTimeline.mockResolvedValue([firstRow, secondRow]);
    mockedGetFileNamesByIds.mockResolvedValue(new Map<string, string>([[FILE_ID, 'acta.pdf']]));
    mockedBuildPaginationMeta.mockReturnValue(pagination);

    const result = await getListService(payload, WORKSPACE_ID);

    expect(mockedGetFileNamesByIds).toHaveBeenCalledTimes(1);
    expect(mockedGetFileNamesByIds).toHaveBeenCalledWith([FILE_ID]);

    expect(result.timeline).toEqual([
      {
        ...firstRow,
        file_name: 'acta.pdf',
      },
      {
        ...secondRow,
        file_name: 'acta.pdf',
      },
    ]);
  });

  it('asigna file_name vacío cuando el file_id no existe en el mapa', async () => {
    const payload = buildPayload();
    const row = buildTimelineRow({
      file_id: FILE_ID,
    });
    const pagination = buildPaginationMeta();

    mockedResolveCaseId.mockResolvedValue(RESOLVED_CASE_ID);
    mockedGetPaginationParams.mockReturnValue({
      page: 1,
      limit: 10,
      skip: 0,
    });
    mockedCountCaseTimeline.mockResolvedValue(1);
    mockedFindCaseTimeline.mockResolvedValue([row]);
    mockedGetFileNamesByIds.mockResolvedValue(new Map<string, string>());
    mockedBuildPaginationMeta.mockReturnValue(pagination);

    const result = await getListService(payload, WORKSPACE_ID);

    expect(result.timeline).toEqual([
      {
        ...row,
        file_name: '',
      },
    ]);
  });

  it('propaga el error cuando findCaseTimeline falla', async () => {
    const payload = buildPayload();

    mockedResolveCaseId.mockResolvedValue(RESOLVED_CASE_ID);
    mockedGetPaginationParams.mockReturnValue({
      page: 1,
      limit: 10,
      skip: 0,
    });
    mockedCountCaseTimeline.mockResolvedValue(1);
    mockedFindCaseTimeline.mockRejectedValue(new Error('database failed'));

    await expect(getListService(payload, WORKSPACE_ID)).rejects.toThrow('database failed');

    expect(mockedResolveCaseId).toHaveBeenCalledTimes(1);
    expect(mockedCountCaseTimeline).toHaveBeenCalledTimes(1);
    expect(mockedFindCaseTimeline).toHaveBeenCalledTimes(1);
    expect(mockedGetFileNamesByIds).not.toHaveBeenCalled();
    expect(mockedBuildPaginationMeta).not.toHaveBeenCalled();
  });
});
