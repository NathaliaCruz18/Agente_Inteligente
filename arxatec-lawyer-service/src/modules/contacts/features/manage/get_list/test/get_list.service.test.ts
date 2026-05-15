import { Pagination } from '../../../../../../utils';
import {
    contactTagExistsInWorkspace,
    countByWorkspace,
    findManyByWorkspace,
} from '../data/get_list.repository';
import type { ContactListRow } from '../domain/get_list.type'
import { getListService } from '../presentation/get_list.service';

jest.mock('../data/get_list.repository', () => ({
    contactTagExistsInWorkspace: jest.fn(),
    countByWorkspace: jest.fn(),
    findManyByWorkspace: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    Pagination: {
        getPaginationParams: jest.fn(),
        buildPaginationMeta: jest.fn(),
    },
}));

const mockedContactTagExistsInWorkspace = jest.mocked(contactTagExistsInWorkspace);
const mockedCountByWorkspace = jest.mocked(countByWorkspace);
const mockedFindManyByWorkspace = jest.mocked(findManyByWorkspace);
const mockedGetPaginationParams = jest.mocked(Pagination.getPaginationParams);
const mockedBuildPaginationMeta = jest.mocked(Pagination.buildPaginationMeta);

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';
const TAG_ID = '550e8400-e29b-41d4-a716-446655440002';

describe('getListService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lista contactos activos, no drafts, con paginación y mapea tags', async () => {
        const contactRows: ContactListRow[] = [
            {
                id: CONTACT_ID,
                full_name: 'Juan Pérez',
                phone: '987654321',
                dni: '12345678',
                email: 'juan@test.com',
                profile_image: 'https://cdn.test/profile.png',
                tags: [
                    {
                        id: TAG_ID,
                        name: 'Cliente VIP',
                        color: 'blue',
                    },
                ],
            },
        ];

        const pagination = {
            total: 1,
            page: 1,
            limit: 10,
            total_pages: 1,
            has_next_page: false,
            has_prev_page: false,
        };

        mockedGetPaginationParams.mockReturnValue({
            page: 1,
            limit: 10,
            skip: 0,
        });

        mockedCountByWorkspace.mockResolvedValue(1);
        mockedFindManyByWorkspace.mockResolvedValue(contactRows);
        mockedBuildPaginationMeta.mockReturnValue(pagination);

        const result = await getListService(WORKSPACE_ID, {
            page: '1',
            limit: '10',
            all: 'false',
        });

        expect(mockedGetPaginationParams).toHaveBeenCalledTimes(1);
        expect(mockedGetPaginationParams).toHaveBeenCalledWith({
            page: '1',
            limit: '10',
            all: 'false',
        });

        expect(mockedContactTagExistsInWorkspace).not.toHaveBeenCalled();

        expect(mockedCountByWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedCountByWorkspace).toHaveBeenCalledWith(
            WORKSPACE_ID,
            undefined,
            undefined,
            false,
        );

        expect(mockedFindManyByWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindManyByWorkspace).toHaveBeenCalledWith(
            WORKSPACE_ID,
            0,
            10,
            undefined,
            undefined,
            false,
        );

        expect(mockedBuildPaginationMeta).toHaveBeenCalledTimes(1);
        expect(mockedBuildPaginationMeta).toHaveBeenCalledWith(1, 1, 10);

        expect(result).toEqual({
            contacts: [
                {
                    id: CONTACT_ID,
                    full_name: 'Juan Pérez',
                    phone: '987654321',
                    dni: '12345678',
                    email: 'juan@test.com',
                    profile_image: 'https://cdn.test/profile.png',
                    tags: [
                        {
                            id: TAG_ID,
                            name: 'Cliente VIP',
                            color: 'blue',
                        },
                    ],
                },
            ],
            pagination,
        });
    });

    it('si all es true, consulta sin límite de take', async () => {
        const pagination = {
            total: 0,
            page: 1,
            limit: 10,
            total_pages: 0,
            has_next_page: false,
            has_prev_page: false,
        };

        mockedGetPaginationParams.mockReturnValue({
            page: 1,
            limit: 10,
            skip: 0,
        });

        mockedCountByWorkspace.mockResolvedValue(0);
        mockedFindManyByWorkspace.mockResolvedValue([]);
        mockedBuildPaginationMeta.mockReturnValue(pagination);

        const result = await getListService(WORKSPACE_ID, {
            page: '1',
            limit: '10',
            all: 'true',
        });

        expect(mockedFindManyByWorkspace).toHaveBeenCalledWith(
            WORKSPACE_ID,
            0,
            undefined,
            undefined,
            undefined,
            false,
        );

        expect(result).toEqual({
            contacts: [],
            pagination,
        });
    });

    it('filtra por búsqueda, tag y archived true cuando el tag pertenece al workspace', async () => {
        const pagination = {
            total: 0,
            page: 2,
            limit: 5,
            total_pages: 0,
            has_next_page: false,
            has_prev_page: true,
        };

        mockedGetPaginationParams.mockReturnValue({
            page: 2,
            limit: 5,
            skip: 5,
        });

        mockedContactTagExistsInWorkspace.mockResolvedValue({ id: TAG_ID });
        mockedCountByWorkspace.mockResolvedValue(0);
        mockedFindManyByWorkspace.mockResolvedValue([]);
        mockedBuildPaginationMeta.mockReturnValue(pagination);

        const result = await getListService(WORKSPACE_ID, {
            page: '2',
            limit: '5',
            search: 'juan',
            all: 'false',
            tag_id: TAG_ID,
            archived: 'true',
        });

        expect(mockedContactTagExistsInWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedContactTagExistsInWorkspace).toHaveBeenCalledWith(
            WORKSPACE_ID,
            TAG_ID,
        );

        expect(mockedCountByWorkspace).toHaveBeenCalledWith(
            WORKSPACE_ID,
            'juan',
            TAG_ID,
            true,
        );

        expect(mockedFindManyByWorkspace).toHaveBeenCalledWith(
            WORKSPACE_ID,
            5,
            5,
            'juan',
            TAG_ID,
            true,
        );

        expect(result).toEqual({
            contacts: [],
            pagination,
        });
    });

    it('retorna lista vacía sin consultar contactos si tag_id no pertenece al workspace', async () => {
        const pagination = {
            total: 0,
            page: 1,
            limit: 10,
            total_pages: 0,
            has_next_page: false,
            has_prev_page: false,
        };

        mockedGetPaginationParams.mockReturnValue({
            page: 1,
            limit: 10,
            skip: 0,
        });

        mockedContactTagExistsInWorkspace.mockResolvedValue(null);
        mockedBuildPaginationMeta.mockReturnValue(pagination);

        const result = await getListService(WORKSPACE_ID, {
            page: '1',
            limit: '10',
            all: 'false',
            tag_id: TAG_ID,
        });

        expect(mockedContactTagExistsInWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedContactTagExistsInWorkspace).toHaveBeenCalledWith(
            WORKSPACE_ID,
            TAG_ID,
        );

        expect(mockedCountByWorkspace).not.toHaveBeenCalled();
        expect(mockedFindManyByWorkspace).not.toHaveBeenCalled();

        expect(mockedBuildPaginationMeta).toHaveBeenCalledTimes(1);
        expect(mockedBuildPaginationMeta).toHaveBeenCalledWith(0, 1, 10);

        expect(result).toEqual({
            contacts: [],
            pagination,
        });
    });
});