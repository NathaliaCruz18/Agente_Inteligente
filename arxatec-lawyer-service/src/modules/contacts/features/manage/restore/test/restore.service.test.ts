import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
    findById,
    restoreContact,
    type RestoreContactRow,
} from '../data/restore.repository';
import { restoreService } from '../presentation/restore.service';

jest.mock('../data/restore.repository', () => ({
    findById: jest.fn(),
    restoreContact: jest.fn(),
}));

const mockedFindById = jest.mocked(findById);
const mockedRestoreContact = jest.mocked(restoreContact);

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';

describe('restoreService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('restaura el contacto cuando existe y está archivado', async () => {
        const contact: RestoreContactRow = {
            id: CONTACT_ID,
            archived: true,
        };

        mockedFindById.mockResolvedValue(contact);
        mockedRestoreContact.mockResolvedValue();

        await expect(
            restoreService(WORKSPACE_ID, { id: CONTACT_ID }),
        ).resolves.toBeUndefined();

        expect(mockedFindById).toHaveBeenCalledTimes(1);
        expect(mockedFindById).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedRestoreContact).toHaveBeenCalledTimes(1);
        expect(mockedRestoreContact).toHaveBeenCalledWith(CONTACT_ID);
    });

    it('lanza AppError 404 cuando el contacto no existe o no pertenece al workspace', async () => {
        mockedFindById.mockResolvedValue(null);

        let caughtError: unknown;

        try {
            await restoreService(WORKSPACE_ID, { id: CONTACT_ID });
        } catch (error) {
            caughtError = error;
        }

        expect(caughtError).toBeInstanceOf(AppError);
        expect(caughtError).toMatchObject({
            message: CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindById).toHaveBeenCalledTimes(1);
        expect(mockedFindById).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);
        expect(mockedRestoreContact).not.toHaveBeenCalled();
    });

    it('lanza AppError 400 cuando el contacto no está archivado', async () => {
        const contact: RestoreContactRow = {
            id: CONTACT_ID,
            archived: false,
        };

        mockedFindById.mockResolvedValue(contact);

        let caughtError: unknown;

        try {
            await restoreService(WORKSPACE_ID, { id: CONTACT_ID });
        } catch (error) {
            caughtError = error;
        }

        expect(caughtError).toBeInstanceOf(AppError);
        expect(caughtError).toMatchObject({
            message: CONTACTS_MESSAGES.CONTACT_NOT_ARCHIVED,
            statusCode: HttpStatusCodes.BAD_REQUEST.code,
        });

        expect(mockedRestoreContact).not.toHaveBeenCalled();
    });

    it('propaga el error si falla restoreContact', async () => {
        const contact: RestoreContactRow = {
            id: CONTACT_ID,
            archived: true,
        };

        mockedFindById.mockResolvedValue(contact);
        mockedRestoreContact.mockRejectedValue(new Error('restore failed'));

        await expect(restoreService(WORKSPACE_ID, { id: CONTACT_ID })).rejects.toThrow(
            'restore failed',
        );

        expect(mockedFindById).toHaveBeenCalledTimes(1);
        expect(mockedRestoreContact).toHaveBeenCalledTimes(1);
        expect(mockedRestoreContact).toHaveBeenCalledWith(CONTACT_ID);
    });
});