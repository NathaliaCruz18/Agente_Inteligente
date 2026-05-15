import prisma from '../../../../../../config/prisma_client';
import {
    findOtherTagWithName,
    findTagById,
    getUpdatedTag,
    updateTagRow,
} from '../data/update.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        contact_tags: {
            findFirst: jest.fn(),
            updateMany: jest.fn(),
        },
    },
}));

type FindTagByIdResult = Awaited<ReturnType<typeof findTagById>>;
type FindOtherTagResult = Awaited<ReturnType<typeof findOtherTagWithName>>;
type UpdatedTagResult = Awaited<ReturnType<typeof getUpdatedTag>>;
type UpdateTagResult = Awaited<ReturnType<typeof updateTagRow>>;

type FindFirstMock = (args: unknown) => Promise<FindTagByIdResult | FindOtherTagResult | UpdatedTagResult>;
type UpdateManyMock = (args: unknown) => Promise<UpdateTagResult>;

const mockedFindFirst = prisma.contact_tags
    .findFirst as unknown as jest.MockedFunction<FindFirstMock>;

const mockedUpdateMany = prisma.contact_tags
    .updateMany as unknown as jest.MockedFunction<UpdateManyMock>;

describe('update tag repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('busca un tag por id y workspace_id', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';
        const tagId = '660e8400-e29b-41d4-a716-446655440000';

        mockedFindFirst.mockResolvedValue({
            id: tagId,
        });

        const result = await findTagById(workspaceId, tagId);

        expect(mockedFindFirst).toHaveBeenCalledWith({
            where: {
                id: tagId,
                workspace_id: workspaceId,
            },
            select: {
                id: true,
            },
        });

        expect(result).toEqual({
            id: tagId,
        });
    });

    it('busca otro tag con el mismo nombre excluyendo el tag actual', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';
        const tagId = '660e8400-e29b-41d4-a716-446655440000';

        mockedFindFirst.mockResolvedValue({
            id: '770e8400-e29b-41d4-a716-446655440000',
        });

        const result = await findOtherTagWithName(workspaceId, tagId, 'Cliente VIP');

        expect(mockedFindFirst).toHaveBeenCalledWith({
            where: {
                workspace_id: workspaceId,
                id: {
                    not: tagId,
                },
                name: {
                    equals: 'Cliente VIP',
                    mode: 'insensitive',
                },
            },
            select: {
                id: true,
            },
        });

        expect(result).toEqual({
            id: '770e8400-e29b-41d4-a716-446655440000',
        });
    });

    it('actualiza un tag por id y workspace_id usando updateMany', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';
        const tagId = '660e8400-e29b-41d4-a716-446655440000';

        mockedUpdateMany.mockResolvedValue({
            count: 1,
        });

        const result = await updateTagRow(workspaceId, tagId, {
            name: 'Cliente VIP',
            color: 'blue',
        });

        expect(mockedUpdateMany).toHaveBeenCalledWith({
            where: {
                id: tagId,
                workspace_id: workspaceId,
            },
            data: {
                name: 'Cliente VIP',
                color: 'blue',
            },
        });

        expect(result).toEqual({
            count: 1,
        });
    });

    it('obtiene el tag actualizado por id y workspace_id', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';
        const tagId = '660e8400-e29b-41d4-a716-446655440000';

        const updatedTag: UpdatedTagResult = {
            id: tagId,
            name: 'Cliente VIP',
            color: 'blue',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-02T00:00:00.000Z'),
        };

        mockedFindFirst.mockResolvedValue(updatedTag);

        const result = await getUpdatedTag(workspaceId, tagId);

        expect(mockedFindFirst).toHaveBeenCalledWith({
            where: {
                id: tagId,
                workspace_id: workspaceId,
            },
            select: {
                id: true,
                name: true,
                color: true,
                created_at: true,
                updated_at: true,
            },
        });

        expect(result).toEqual(updatedTag);
    });
});