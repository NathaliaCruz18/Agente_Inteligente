import prisma from '../../../../../../config/prisma_client';

import { createTagRow, findTagByNameInsensitive } from '../data/create.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        contact_tags: {
            findFirst: jest.fn(),
            create: jest.fn(),
        },
    },
}));

type FoundTag = Awaited<ReturnType<typeof findTagByNameInsensitive>>;
type CreatedTag = Awaited<ReturnType<typeof createTagRow>>;

type FindFirstMock = (args: unknown) => Promise<FoundTag>;
type CreateMock = (args: unknown) => Promise<CreatedTag>;

const mockedFindFirst = prisma.contact_tags.findFirst as unknown as jest.MockedFunction<FindFirstMock>;
const mockedCreate = prisma.contact_tags.create as unknown as jest.MockedFunction<CreateMock>;

describe('create tag repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('busca un tag por nombre de forma case-insensitive dentro del workspace', async () => {
        const foundTag: FoundTag = {
            id: '550e8400-e29b-41d4-a716-446655440000',
        };

        mockedFindFirst.mockResolvedValue(foundTag);

        const result = await findTagByNameInsensitive(
            '660e8400-e29b-41d4-a716-446655440000',
            'Cliente VIP',
        );

        expect(mockedFindFirst).toHaveBeenCalledWith({
            where: {
                workspace_id: '660e8400-e29b-41d4-a716-446655440000',
                name: {
                    equals: 'Cliente VIP',
                    mode: 'insensitive',
                },
            },
            select: {
                id: true,
            },
        });
        expect(result).toEqual(foundTag);
    });

    it('crea un tag con color', async () => {
        const createdTag: CreatedTag = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            name: 'Cliente VIP',
            color: 'blue',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedCreate.mockResolvedValue(createdTag);

        const result = await createTagRow(
            '660e8400-e29b-41d4-a716-446655440000',
            'Cliente VIP',
            'blue',
        );

        expect(mockedCreate).toHaveBeenCalledWith({
            data: {
                workspace_id: '660e8400-e29b-41d4-a716-446655440000',
                name: 'Cliente VIP',
                color: 'blue',
            },
            select: {
                id: true,
                name: true,
                color: true,
                created_at: true,
                updated_at: true,
            },
        });
        expect(result).toEqual(createdTag);
    });

    it('crea un tag con color null cuando no recibe color', async () => {
        const createdTag: CreatedTag = {
            id: '550e8400-e29b-41d4-a716-446655440000',
            name: 'Cliente VIP',
            color: null,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedCreate.mockResolvedValue(createdTag);

        const result = await createTagRow(
            '660e8400-e29b-41d4-a716-446655440000',
            'Cliente VIP',
        );

        expect(mockedCreate).toHaveBeenCalledWith({
            data: {
                workspace_id: '660e8400-e29b-41d4-a716-446655440000',
                name: 'Cliente VIP',
                color: null,
            },
            select: {
                id: true,
                name: true,
                color: true,
                created_at: true,
                updated_at: true,
            },
        });
        expect(result).toEqual(createdTag);
    });
});