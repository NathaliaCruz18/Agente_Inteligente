import { findTagsByWorkspace } from '../data/get_list.repository';
import { getListTagsService } from '../presentation/get_list.service';

jest.mock('../data/get_list.repository', () => ({
    findTagsByWorkspace: jest.fn(),
}));

const mockedFindTagsByWorkspace = jest.mocked(findTagsByWorkspace);

type FindTagsResult = Awaited<ReturnType<typeof findTagsByWorkspace>>;

describe('getListTagsService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna los tags del workspace dentro de la propiedad tags', async () => {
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

        mockedFindTagsByWorkspace.mockResolvedValue(rows);

        const result = await getListTagsService(workspaceId);

        expect(mockedFindTagsByWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindTagsByWorkspace).toHaveBeenCalledWith(workspaceId);

        expect(result).toEqual({
            tags: [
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
            ],
        });
    });

    it('retorna tags vacío cuando el workspace no tiene tags', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';

        mockedFindTagsByWorkspace.mockResolvedValue([]);

        const result = await getListTagsService(workspaceId);

        expect(mockedFindTagsByWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindTagsByWorkspace).toHaveBeenCalledWith(workspaceId);

        expect(result).toEqual({
            tags: [],
        });
    });
});