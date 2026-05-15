import { MODULES_FILES } from '../../../../../../types';
import { persistDraftContactWithAttachmentsFolder } from '../data/create_draft.repository';
import { createDraftService } from '../presentation/create_draft.service';

jest.mock('../data/create_draft.repository', () => ({
    persistDraftContactWithAttachmentsFolder: jest.fn(),
}));

const mockedPersistDraftContactWithAttachmentsFolder = jest.mocked(
    persistDraftContactWithAttachmentsFolder,
);

describe('createDraftService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea un borrador de contacto usando el módulo CONTACTS', async () => {
        const result = {
            contact_id: '550e8400-e29b-41d4-a716-446655440000',
            folder_id: '550e8400-e29b-41d4-a716-446655440001',
        };

        mockedPersistDraftContactWithAttachmentsFolder.mockResolvedValue(result);

        await expect(
            createDraftService('550e8400-e29b-41d4-a716-446655440002'),
        ).resolves.toEqual(result);

        expect(mockedPersistDraftContactWithAttachmentsFolder).toHaveBeenCalledTimes(1);
        expect(mockedPersistDraftContactWithAttachmentsFolder).toHaveBeenCalledWith({
            workspace_id: '550e8400-e29b-41d4-a716-446655440002',
            module: MODULES_FILES.CONTACTS,
        });
    });
});