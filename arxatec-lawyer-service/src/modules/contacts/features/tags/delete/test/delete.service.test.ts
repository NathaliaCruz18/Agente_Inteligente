import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { deleteTag } from '../data/delete.repository';
import { deleteTagService } from '..//presentation/delete.service';

jest.mock('../data/delete.repository', () => ({
    deleteTag: jest.fn(),
}));

const mockedDeleteTag = jest.mocked(deleteTag);

type DeleteTagResult = Awaited<ReturnType<typeof deleteTag>>;

describe('deleteTagService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('elimina el tag cuando pertenece al workspace', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';
        const tagId = '660e8400-e29b-41d4-a716-446655440000';

        const deleteResult: DeleteTagResult = {
            count: 1,
        };

        mockedDeleteTag.mockResolvedValue(deleteResult);

        await expect(
            deleteTagService(workspaceId, {
                tag_id: tagId,
            }),
        ).resolves.toBeUndefined();

        expect(mockedDeleteTag).toHaveBeenCalledTimes(1);
        expect(mockedDeleteTag).toHaveBeenCalledWith(workspaceId, tagId);
    });

    it('lanza AppError 404 cuando el tag no existe o no pertenece al workspace', async () => {
        const workspaceId = '550e8400-e29b-41d4-a716-446655440000';
        const tagId = '660e8400-e29b-41d4-a716-446655440000';

        const deleteResult: DeleteTagResult = {
            count: 0,
        };

        mockedDeleteTag.mockResolvedValue(deleteResult);

        await expect(
            deleteTagService(workspaceId, {
                tag_id: tagId,
            }),
        ).rejects.toMatchObject({
            message: CONTACTS_MESSAGES.CONTACT_TAG_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        await expect(
            deleteTagService(workspaceId, {
                tag_id: tagId,
            }),
        ).rejects.toBeInstanceOf(AppError);

        expect(mockedDeleteTag).toHaveBeenCalledTimes(2);
    });
});