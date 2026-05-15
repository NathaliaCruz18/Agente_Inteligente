import { deleteFile } from '../../../../../../infrastructure';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
    decrementWorkspaceStorage,
    deleteContactById,
    deleteFileRow,
    findContactAttachmentFiles,
    findDraftContact,
} from '../data/delete_draft.repository';
import type {
    ContactAttachmentFileRow,
    DraftContactRow,
} from '../domain/delete_draft.types'
import { deleteDraftService } from '../presentation/delete_draft.service';
import type { DeleteObjectCommandOutput } from '@aws-sdk/client-s3';

jest.mock('../../../../../../infrastructure', () => ({
    deleteFile: jest.fn(),
}));

jest.mock('../data/delete_draft.repository', () => ({
    findDraftContact: jest.fn(),
    findContactAttachmentFiles: jest.fn(),
    deleteFileRow: jest.fn(),
    decrementWorkspaceStorage: jest.fn(),
    deleteContactById: jest.fn(),
}));

const mockedDeleteFile = jest.mocked(deleteFile);
const mockedFindDraftContact = jest.mocked(findDraftContact);
const mockedFindContactAttachmentFiles = jest.mocked(findContactAttachmentFiles);
const mockedDeleteFileRow = jest.mocked(deleteFileRow);
const mockedDecrementWorkspaceStorage = jest.mocked(decrementWorkspaceStorage);
const mockedDeleteContactById = jest.mocked(deleteContactById);

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440002';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440003';
const deleteObjectOutput: DeleteObjectCommandOutput = {
    $metadata: {},
};
describe('deleteDraftService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('elimina el draft sin adjuntos', async () => {
        const contact: DraftContactRow = {
            id: CONTACT_ID,
        };

        mockedFindDraftContact.mockResolvedValue(contact);
        mockedFindContactAttachmentFiles.mockResolvedValue([]);
        mockedDeleteContactById.mockResolvedValue({ id: CONTACT_ID });

        await expect(
            deleteDraftService({ id: CONTACT_ID }, WORKSPACE_ID),
        ).resolves.toBeUndefined();

        expect(mockedFindDraftContact).toHaveBeenCalledTimes(1);
        expect(mockedFindDraftContact).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedFindContactAttachmentFiles).toHaveBeenCalledTimes(1);
        expect(mockedFindContactAttachmentFiles).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(mockedDeleteFile).not.toHaveBeenCalled();
        expect(mockedDeleteFileRow).not.toHaveBeenCalled();
        expect(mockedDecrementWorkspaceStorage).not.toHaveBeenCalled();

        expect(mockedDeleteContactById).toHaveBeenCalledTimes(1);
        expect(mockedDeleteContactById).toHaveBeenCalledWith(CONTACT_ID);
    });

    it('elimina adjuntos, descuenta storage solo si size es mayor a cero y luego elimina el draft', async () => {
        const contact: DraftContactRow = {
            id: CONTACT_ID,
        };

        const attachments: ContactAttachmentFileRow[] = [
            {
                file: {
                    id: FILE_ID_ONE,
                    key: 'contacts/drafts/file-one.pdf',
                    size: 1200,
                },
            },
            {
                file: {
                    id: FILE_ID_TWO,
                    key: 'contacts/drafts/file-two.pdf',
                    size: null,
                },
            },
        ];

        mockedFindDraftContact.mockResolvedValue(contact);
        mockedFindContactAttachmentFiles.mockResolvedValue(attachments);
        mockedDeleteFile.mockResolvedValue(deleteObjectOutput);
        mockedDeleteFileRow
            .mockResolvedValueOnce({ id: FILE_ID_ONE })
            .mockResolvedValueOnce({ id: FILE_ID_TWO });
        mockedDecrementWorkspaceStorage.mockResolvedValue({ id: WORKSPACE_ID });
        mockedDeleteContactById.mockResolvedValue({ id: CONTACT_ID });

        await expect(
            deleteDraftService({ id: CONTACT_ID }, WORKSPACE_ID),
        ).resolves.toBeUndefined();

        expect(mockedDeleteFile).toHaveBeenCalledTimes(2);
        expect(mockedDeleteFile).toHaveBeenNthCalledWith(
            1,
            'contacts/drafts/file-one.pdf',
        );
        expect(mockedDeleteFile).toHaveBeenNthCalledWith(
            2,
            'contacts/drafts/file-two.pdf',
        );

        expect(mockedDeleteFileRow).toHaveBeenCalledTimes(2);
        expect(mockedDeleteFileRow).toHaveBeenNthCalledWith(1, FILE_ID_ONE);
        expect(mockedDeleteFileRow).toHaveBeenNthCalledWith(2, FILE_ID_TWO);

        expect(mockedDecrementWorkspaceStorage).toHaveBeenCalledTimes(1);
        expect(mockedDecrementWorkspaceStorage).toHaveBeenCalledWith(
            WORKSPACE_ID,
            1200,
        );

        expect(mockedDeleteContactById).toHaveBeenCalledTimes(1);
        expect(mockedDeleteContactById).toHaveBeenCalledWith(CONTACT_ID);
    });

    it('lanza AppError 404 si el contacto no existe o no es draft', async () => {
        mockedFindDraftContact.mockResolvedValue(null);

        let caughtError: unknown;

        try {
            await deleteDraftService({ id: CONTACT_ID }, WORKSPACE_ID);
        } catch (error) {
            caughtError = error;
        }

        expect(caughtError).toBeInstanceOf(AppError);
        expect(caughtError).toMatchObject({
            message: CONTACTS_MESSAGES.CONTACT_DRAFT_NOT_FOUND_OR_NOT_DRAFT,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindDraftContact).toHaveBeenCalledTimes(1);
        expect(mockedFindDraftContact).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedFindContactAttachmentFiles).not.toHaveBeenCalled();
        expect(mockedDeleteFile).not.toHaveBeenCalled();
        expect(mockedDeleteFileRow).not.toHaveBeenCalled();
        expect(mockedDecrementWorkspaceStorage).not.toHaveBeenCalled();
        expect(mockedDeleteContactById).not.toHaveBeenCalled();
    });

    it('propaga el error si falla deleteFile y no elimina la fila ni el contacto', async () => {
        const contact: DraftContactRow = {
            id: CONTACT_ID,
        };

        const attachments: ContactAttachmentFileRow[] = [
            {
                file: {
                    id: FILE_ID_ONE,
                    key: 'contacts/drafts/file-one.pdf',
                    size: 1200,
                },
            },
        ];

        mockedFindDraftContact.mockResolvedValue(contact);
        mockedFindContactAttachmentFiles.mockResolvedValue(attachments);
        mockedDeleteFile.mockRejectedValue(new Error('storage delete failed'));

        await expect(deleteDraftService({ id: CONTACT_ID }, WORKSPACE_ID)).rejects.toThrow(
            'storage delete failed',
        );

        expect(mockedDeleteFile).toHaveBeenCalledTimes(1);
        expect(mockedDeleteFile).toHaveBeenCalledWith('contacts/drafts/file-one.pdf');

        expect(mockedDeleteFileRow).not.toHaveBeenCalled();
        expect(mockedDecrementWorkspaceStorage).not.toHaveBeenCalled();
        expect(mockedDeleteContactById).not.toHaveBeenCalled();
    });
});