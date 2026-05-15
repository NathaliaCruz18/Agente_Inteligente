import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { archiveContact, findById } from '../data/archive.repository';
import { archiveService } from '../presentation/archive.service';

jest.mock('../data/archive.repository', () => ({
    findById: jest.fn(),
    archiveContact: jest.fn(),
}));

const mockedFindById = jest.mocked(findById);
const mockedArchiveContact = jest.mocked(archiveContact);

type ContactRow = NonNullable<Awaited<ReturnType<typeof findById>>>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';

describe('archiveService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('archiva el contacto cuando existe en el workspace y no está archivado', async () => {
        const contact: ContactRow = {
            id: CONTACT_ID,
        };

        mockedFindById.mockResolvedValue(contact);
        mockedArchiveContact.mockResolvedValue();

        await expect(archiveService(CONTACT_ID, WORKSPACE_ID)).resolves.toBeUndefined();

        expect(mockedFindById).toHaveBeenCalledTimes(1);
        expect(mockedFindById).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedArchiveContact).toHaveBeenCalledTimes(1);
        expect(mockedArchiveContact).toHaveBeenCalledWith(CONTACT_ID);
    });

    it('lanza AppError 404 cuando el contacto no existe, no pertenece al workspace o ya está archivado', async () => {
        mockedFindById.mockResolvedValue(null);

        let caughtError: unknown;

        try {
            await archiveService(CONTACT_ID, WORKSPACE_ID);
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
        expect(mockedArchiveContact).not.toHaveBeenCalled();
    });

    it('propaga el error si falla archiveContact', async () => {
        const contact: ContactRow = {
            id: CONTACT_ID,
        };

        mockedFindById.mockResolvedValue(contact);
        mockedArchiveContact.mockRejectedValue(new Error('archive failed'));

        await expect(archiveService(CONTACT_ID, WORKSPACE_ID)).rejects.toThrow(
            'archive failed',
        );

        expect(mockedFindById).toHaveBeenCalledTimes(1);
        expect(mockedArchiveContact).toHaveBeenCalledTimes(1);
        expect(mockedArchiveContact).toHaveBeenCalledWith(CONTACT_ID);
    });
});