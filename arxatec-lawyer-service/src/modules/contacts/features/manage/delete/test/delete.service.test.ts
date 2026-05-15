import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { deleteService } from '../presentation/delete.service';
import {
    findDeletableById,
    permanentlyDeleteContact,
} from '../data/delete.repository';

jest.mock('../data/delete.repository', () => ({
    findDeletableById: jest.fn(),
    permanentlyDeleteContact: jest.fn(),
}));

const mockedFindActiveById = jest.mocked(findDeletableById);
const mockedPermanentlyDeleteContact = jest.mocked(permanentlyDeleteContact);

type ActiveContact = NonNullable<Awaited<ReturnType<typeof findDeletableById>>>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';

describe('deleteService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('elimina permanentemente el contacto cuando existe en el workspace', async () => {
        const contact: ActiveContact = {
            id: CONTACT_ID,
        };

        mockedFindActiveById.mockResolvedValue(contact);
        mockedPermanentlyDeleteContact.mockResolvedValue();

        await expect(
            deleteService(WORKSPACE_ID, { id: CONTACT_ID }),
        ).resolves.toBeUndefined();

        expect(mockedFindActiveById).toHaveBeenCalledTimes(1);
        expect(mockedFindActiveById).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedPermanentlyDeleteContact).toHaveBeenCalledTimes(1);
        expect(mockedPermanentlyDeleteContact).toHaveBeenCalledWith(CONTACT_ID);
    });

    it('lanza AppError 404 cuando el contacto no existe o no pertenece al workspace', async () => {
        mockedFindActiveById.mockResolvedValue(null);

        let caughtError: unknown;

        try {
            await deleteService(WORKSPACE_ID, { id: CONTACT_ID });
        } catch (error) {
            caughtError = error;
        }

        expect(caughtError).toBeInstanceOf(AppError);
        expect(caughtError).toMatchObject({
            message: CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindActiveById).toHaveBeenCalledTimes(1);
        expect(mockedFindActiveById).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);
        expect(mockedPermanentlyDeleteContact).not.toHaveBeenCalled();
    });

    it('propaga el error si falla la eliminación permanente', async () => {
        const contact: ActiveContact = {
            id: CONTACT_ID,
        };

        mockedFindActiveById.mockResolvedValue(contact);
        mockedPermanentlyDeleteContact.mockRejectedValue(new Error('delete failed'));

        await expect(deleteService(WORKSPACE_ID, { id: CONTACT_ID })).rejects.toThrow(
            'delete failed',
        );

        expect(mockedFindActiveById).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);
        expect(mockedPermanentlyDeleteContact).toHaveBeenCalledWith(CONTACT_ID);
    });
});