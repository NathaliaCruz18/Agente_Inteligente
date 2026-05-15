import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { createTagRow, findTagByNameInsensitive } from '../data/create.repository';
import { createTagService } from '../presentation/create.service';

jest.mock('../data/create.repository', () => ({
    createTagRow: jest.fn(),
    findTagByNameInsensitive: jest.fn(),
}));

const mockedCreateTagRow = jest.mocked(createTagRow);
const mockedFindTagByNameInsensitive = jest.mocked(findTagByNameInsensitive);

type CreatedTag = Awaited<ReturnType<typeof createTagRow>>;

describe('createTagService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea un tag cuando no existe otro con el mismo nombre', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';

        const createdTag: CreatedTag = {
            id: '660e8400-e29b-41d4-a716-446655440000',
            name: 'Cliente VIP',
            color: 'blue',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindTagByNameInsensitive.mockResolvedValue(null);
        mockedCreateTagRow.mockResolvedValue(createdTag);

        const result = await createTagService(workspaceId, {
            name: '  Cliente VIP  ',
            color: 'blue',
        });

        expect(mockedFindTagByNameInsensitive).toHaveBeenCalledWith(
            workspaceId,
            'Cliente VIP',
        );
        expect(mockedCreateTagRow).toHaveBeenCalledWith(
            workspaceId,
            'Cliente VIP',
            'blue',
        );
        expect(result).toEqual(createdTag);
    });

    it('crea el tag con color null cuando el body contiene color null', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';

        const createdTag: CreatedTag = {
            id: '660e8400-e29b-41d4-a716-446655440000',
            name: 'Cliente',
            color: null,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindTagByNameInsensitive.mockResolvedValue(null);
        mockedCreateTagRow.mockResolvedValue(createdTag);

        const result = await createTagService(workspaceId, {
            name: 'Cliente',
            color: null,
        });

        expect(mockedCreateTagRow).toHaveBeenCalledWith(
            workspaceId,
            'Cliente',
            null,
        );
        expect(result).toEqual(createdTag);
    });

    it('lanza AppError 409 cuando ya existe un tag con el mismo nombre', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';

        mockedFindTagByNameInsensitive.mockResolvedValue({
            id: '660e8400-e29b-41d4-a716-446655440000',
        });

        await expect(
            createTagService(workspaceId, {
                name: 'Cliente VIP',
                color: 'blue',
            }),
        ).rejects.toMatchObject({
            message: CONTACTS_MESSAGES.CONTACT_TAG_DUPLICATE_NAME_ERROR,
            statusCode: HttpStatusCodes.CONFLICT.code,
        });

        expect(mockedCreateTagRow).not.toHaveBeenCalled();
    });
});