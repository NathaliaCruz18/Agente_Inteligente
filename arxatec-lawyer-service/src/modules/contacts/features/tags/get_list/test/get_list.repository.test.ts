import prisma from '../../../../../../config/prisma_client';

import { findTagsByWorkspace } from '../data/get_list.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        contact_tags: {
            findMany: jest.fn(),
        },
    },
}));

type FindTagsResult = Awaited<ReturnType<typeof findTagsByWorkspace>>;
type FindManyMock = (args: unknown) => Promise<FindTagsResult>;

const mockedFindMany = prisma.contact_tags
    .findMany as unknown as jest.MockedFunction<FindManyMock>;

describe('get list tags repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('busca tags por workspace ordenados por nombre ascendente', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';

        const rows: FindTagsResult = [
            {
                id: '660e8400-e29b-41d4-a716-446655440000',
                name: 'Cliente',
                color: 'blue',
                created_at: new Date('2026-01-01T00:00:00.000Z'),
                updated_at: new Date('2026-01-01T00:00:00.000Z'),
            },
            {
                id: '770e8400-e29b-41d4-a716-446655440000',
                name: 'Prospecto',
                color: null,
                created_at: new Date('2026-01-02T00:00:00.000Z'),
                updated_at: new Date('2026-01-02T00:00:00.000Z'),
            },
        ];

        mockedFindMany.mockResolvedValue(rows);

        const result = await findTagsByWorkspace(workspaceId);

        expect(mockedFindMany).toHaveBeenCalledTimes(1);
        expect(mockedFindMany).toHaveBeenCalledWith({
            where: {
                workspace_id: workspaceId,
            },
            select: {
                id: true,
                name: true,
                color: true,
                created_at: true,
                updated_at: true,
            },
            orderBy: {
                name: 'asc',
            },
        });

        expect(result).toEqual(rows);
    });

    it('retorna un arreglo vacío cuando el workspace no tiene tags', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';

        mockedFindMany.mockResolvedValue([]);

        const result = await findTagsByWorkspace(workspaceId);

        expect(mockedFindMany).toHaveBeenCalledWith({
            where: {
                workspace_id: workspaceId,
            },
            select: {
                id: true,
                name: true,
                color: true,
                created_at: true,
                updated_at: true,
            },
            orderBy: {
                name: 'asc',
            },
        });

        expect(result).toEqual([]);
    });
});