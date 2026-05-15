import { Pagination } from '../../../../../../utils';
import {
    CASE_CATEGORY,
    CASE_STATUS,
    CASE_URGENCY,
} from '../../../../../../types';

import { getListService } from '../presentation/get_list.service';
import {
    countCases,
    findCases,
} from '../data/get_list.repository';
import { mapCaseCreator } from '../../shared/map_case_creator';

jest.mock('../data/get_list.repository', () => ({
    countCases: jest.fn(),
    findCases: jest.fn(),
}));

jest.mock('../../shared/map_case_creator', () => ({
    mapCaseCreator: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    Pagination: {
        getPaginationParams: jest.fn(),
        buildPaginationMeta: jest.fn(),
    },
}));

const mockedCountCases = jest.mocked(countCases);
const mockedFindCases = jest.mocked(findCases);
const mockedMapCaseCreator = jest.mocked(mapCaseCreator);
const mockedGetPaginationParams = jest.mocked(Pagination.getPaginationParams);
const mockedBuildPaginationMeta = jest.mocked(Pagination.buildPaginationMeta);

type CaseListRow = Awaited<ReturnType<typeof findCases>>[number];

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440004';
const CREATED_AT = new Date('2026-04-29T10:00:00.000Z');

function buildCaseRow(overrides: Partial<CaseListRow> = {}): CaseListRow {
    return {
        id: '550e8400-e29b-41d4-a716-446655440001',
        title: 'Caso de prueba',
        status: CASE_STATUS.IN_PROGRESS,
        category: CASE_CATEGORY.CIVIL,
        created_at: CREATED_AT,
        urgency: CASE_URGENCY.MEDIUM,
        description: 'Descripción completa del caso de prueba.',
        created_by_user_id: USER_ID,
        contact_id: CONTACT_ID,
        reference_code: 'CASE-2026-001',
        created_by: {
            user: {
                first_name: 'Yems',
                last_name: 'Dev',
                profile_image: 'https://example.com/avatar.png',
            },
        },
        ...overrides,
    };
}

describe('getListService', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedGetPaginationParams.mockReturnValue({
            page: 2,
            limit: 10,
            skip: 10,
        });

        mockedBuildPaginationMeta.mockReturnValue({
            total: 1,
            total_pages: 1,
            page: 2,
            limit: 10,
            has_next_page: false,
            has_prev_page: true,
        });

        mockedMapCaseCreator.mockReturnValue(null);
    });

    it('retorna casos mapeados con paginación', async () => {
        const query = {
            page: 2,
            limit: 10,
            search: 'contrato',
            category: CASE_CATEGORY.CIVIL,
            status: CASE_STATUS.IN_PROGRESS,
            urgency: CASE_URGENCY.MEDIUM,
            contact_id: CONTACT_ID,
            archived: 'false' as const,
        };

        const row = buildCaseRow();

        mockedCountCases.mockResolvedValue(1);
        mockedFindCases.mockResolvedValue([row]);

        const result = await getListService(WORKSPACE_ID, query);

        const expectedFilters = {
            search: 'contrato',
            category: CASE_CATEGORY.CIVIL,
            status: CASE_STATUS.IN_PROGRESS,
            urgency: CASE_URGENCY.MEDIUM,
            contact_id: CONTACT_ID,
            archivedOnly: false,
        };

        expect(mockedGetPaginationParams).toHaveBeenCalledTimes(1);
        expect(mockedGetPaginationParams).toHaveBeenCalledWith(query);

        expect(mockedCountCases).toHaveBeenCalledTimes(1);
        expect(mockedCountCases).toHaveBeenCalledWith(WORKSPACE_ID, expectedFilters);

        expect(mockedFindCases).toHaveBeenCalledTimes(1);
        expect(mockedFindCases).toHaveBeenCalledWith(WORKSPACE_ID, 10, 10, expectedFilters);

        expect(mockedMapCaseCreator).toHaveBeenCalledTimes(1);
        expect(mockedMapCaseCreator).toHaveBeenCalledWith(row.created_by?.user);

        expect(mockedBuildPaginationMeta).toHaveBeenCalledTimes(1);
        expect(mockedBuildPaginationMeta).toHaveBeenCalledWith(1, 2, 10);

        expect(result).toEqual({
            cases: [
                {
                    id: row.id,
                    title: row.title,
                    status: row.status,
                    category: row.category,
                    reference_code: row.reference_code,
                    is_public: false,
                    created_at: row.created_at,
                    lawyer_id: USER_ID,
                    client_id: null,
                    contact_id: CONTACT_ID,
                    description: row.description,
                    urgency: row.urgency,
                    creator: null,
                },
            ],
            pagination: {
                total: 1,
                total_pages: 1,
                page: 2,
                limit: 10,
                has_next_page: false,
                has_prev_page: true,
            },
        });
    });

    it('convierte archived=true en archivedOnly=true', async () => {
        const query = {
            archived: 'true' as const,
        };

        mockedCountCases.mockResolvedValue(0);
        mockedFindCases.mockResolvedValue([]);

        await getListService(WORKSPACE_ID, query);

        expect(mockedCountCases).toHaveBeenCalledWith(WORKSPACE_ID, {
            search: undefined,
            category: undefined,
            status: undefined,
            urgency: undefined,
            contact_id: undefined,
            archivedOnly: true,
        });

        expect(mockedFindCases).toHaveBeenCalledWith(WORKSPACE_ID, 10, 10, {
            search: undefined,
            category: undefined,
            status: undefined,
            urgency: undefined,
            contact_id: undefined,
            archivedOnly: true,
        });
    });

    it('retorna contact_id como null y creator como null cuando no hay contacto ni creador cargado', async () => {
        const row = buildCaseRow({
            contact_id: null,
            created_by: undefined,
        });

        mockedCountCases.mockResolvedValue(1);
        mockedFindCases.mockResolvedValue([row]);
        mockedMapCaseCreator.mockReturnValue(null);

        const result = await getListService(WORKSPACE_ID, {});

        expect(mockedMapCaseCreator).toHaveBeenCalledWith(undefined);

        expect(result.cases[0]).toEqual(
            expect.objectContaining({
                lawyer_id: USER_ID,
                contact_id: null,
                creator: null,
            }),
        );
    });
});