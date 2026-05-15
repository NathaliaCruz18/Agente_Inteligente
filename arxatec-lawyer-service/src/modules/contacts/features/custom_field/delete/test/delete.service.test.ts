import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
    deleteCustomFieldById,
    findCustomFieldInWorkspace,
} from '../data/delete.repository';
import { deleteCustomFieldService } from '../presentation/delete.service';

jest.mock('../data/delete.repository', () => ({
    findCustomFieldInWorkspace: jest.fn(),
    deleteCustomFieldById: jest.fn(),
}));

const mockedFindCustomFieldInWorkspace = jest.mocked(findCustomFieldInWorkspace);
const mockedDeleteCustomFieldById = jest.mocked(deleteCustomFieldById);

type CustomFieldRow = NonNullable<
    Awaited<ReturnType<typeof findCustomFieldInWorkspace>>
>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';
const FIELD_ID = '550e8400-e29b-41d4-a716-446655440002';

describe('deleteCustomFieldService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('elimina el custom field cuando pertenece a un contacto activo del workspace', async () => {
        const field: CustomFieldRow = {
            id: FIELD_ID,
        };

        mockedFindCustomFieldInWorkspace.mockResolvedValue(field);
        mockedDeleteCustomFieldById.mockImplementation(async (): Promise<void> => { });

        await expect(
            deleteCustomFieldService(WORKSPACE_ID, {
                id: CONTACT_ID,
                field_id: FIELD_ID,
            }),
        ).resolves.toBeUndefined();

        expect(mockedFindCustomFieldInWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindCustomFieldInWorkspace).toHaveBeenCalledWith(
            FIELD_ID,
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(mockedDeleteCustomFieldById).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCustomFieldById).toHaveBeenCalledWith(FIELD_ID);
    });

    it('lanza AppError 404 si el custom field no existe o no pertenece al contacto/workspace', async () => {
        mockedFindCustomFieldInWorkspace.mockResolvedValue(null);

        let caughtError: unknown;

        try {
            await deleteCustomFieldService(WORKSPACE_ID, {
                id: CONTACT_ID,
                field_id: FIELD_ID,
            });
        } catch (error) {
            caughtError = error;
        }

        expect(caughtError).toBeInstanceOf(AppError);
        expect(caughtError).toMatchObject({
            message: CONTACTS_MESSAGES.CUSTOM_FIELD_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindCustomFieldInWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindCustomFieldInWorkspace).toHaveBeenCalledWith(
            FIELD_ID,
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(mockedDeleteCustomFieldById).not.toHaveBeenCalled();
    });

    it('propaga el error si falla deleteCustomFieldById', async () => {
        const field: CustomFieldRow = {
            id: FIELD_ID,
        };

        mockedFindCustomFieldInWorkspace.mockResolvedValue(field);
        mockedDeleteCustomFieldById.mockRejectedValue(new Error('delete failed'));

        await expect(
            deleteCustomFieldService(WORKSPACE_ID, {
                id: CONTACT_ID,
                field_id: FIELD_ID,
            }),
        ).rejects.toThrow('delete failed');

        expect(mockedFindCustomFieldInWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCustomFieldById).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCustomFieldById).toHaveBeenCalledWith(FIELD_ID);
    });
});