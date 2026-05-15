import type { Express } from 'express';
import { AppError } from '../../../../../../utils';
import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { deleteFile, keyFromS3Url, uploadFile } from '../../../../../../infrastructure';
import { assertContactTagIdsForWorkspace } from '../../../tags/shared/data/validate_tags.repository';
import { findById, updateContact } from '../data/update.repository';
import { updateService } from '../presentation/update.service';

jest.mock('../data/update.repository', () => ({
    findById: jest.fn(),
    updateContact: jest.fn(),
}));

jest.mock('../../../../../../infrastructure', () => ({
    uploadFile: jest.fn(),
    deleteFile: jest.fn(),
    keyFromS3Url: jest.fn(),
}));

jest.mock('../../../tags/shared/data/validate_tags.repository', () => ({
    assertContactTagIdsForWorkspace: jest.fn(),
}));

const mockedFindById = jest.mocked(findById);
const mockedUpdateContact = jest.mocked(updateContact);
const mockedUploadFile = jest.mocked(uploadFile);
const mockedDeleteFile = jest.mocked(deleteFile);
const mockedKeyFromS3Url = jest.mocked(keyFromS3Url);
const mockedAssertContactTagIdsForWorkspace = jest.mocked(assertContactTagIdsForWorkspace);

type ContactRow = NonNullable<Awaited<ReturnType<typeof findById>>>;
type UploadedFileResult = Awaited<ReturnType<typeof uploadFile>>;
type DeleteFileResult = Awaited<ReturnType<typeof deleteFile>>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';
const TAG_ID = '550e8400-e29b-41d4-a716-446655440002';

function buildContactRow(overrides: Partial<ContactRow> = {}): ContactRow {
    return {
        id: CONTACT_ID,
        profile_image: null,
        full_name: 'Juan Pérez',
        phone: '987654321',
        dni: '12345678',
        email: 'juan@test.com',
        ...overrides,
    };
}

function buildAvatarMock(): Express.Multer.File {
    return {
        fieldname: 'avatar',
        originalname: 'avatar.png',
        encoding: '7bit',
        mimetype: 'image/png',
        size: 1024,
        buffer: Buffer.from('avatar'),
        destination: '',
        filename: '',
        path: '',
        stream: null as unknown as Express.Multer.File['stream'],
    };
}

function buildUploadedFileResult(): UploadedFileResult {
    return {
        response: {
            $metadata: {},
        },
        key: 'public/contacts/avatars/avatar.png',
        url: 'https://cdn.test/avatar.png',
    };
}

function buildDeleteFileResult(): DeleteFileResult {
    return {
        $metadata: {},
    };
}

describe('updateService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza datos básicos del contacto sin tocar avatar ni tags', async () => {
        mockedFindById.mockResolvedValue(buildContactRow());
        mockedUpdateContact.mockResolvedValue();

        await updateService(
            WORKSPACE_ID,
            { id: CONTACT_ID },
            {
                full_name: 'Juan Actualizado',
                phone: '999999999',
                dni: '87654321',
                email: 'actualizado@test.com',
            },
            undefined,
        );

        expect(mockedFindById).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(mockedUploadFile).not.toHaveBeenCalled();
        expect(mockedDeleteFile).not.toHaveBeenCalled();
        expect(mockedAssertContactTagIdsForWorkspace).not.toHaveBeenCalled();

        expect(mockedUpdateContact).toHaveBeenCalledWith({
            id: CONTACT_ID,
            workspace_id: WORKSPACE_ID,
            data: {
                full_name: 'Juan Actualizado',
                phone: '999999999',
                dni: '87654321',
                email: 'actualizado@test.com',
            },
            custom_fields: undefined,
            tag_ids: undefined,
        });
    });

    it('lanza AppError si el contacto no existe o está archivado', async () => {
        mockedFindById.mockResolvedValue(null);

        await expect(
            updateService(WORKSPACE_ID, { id: CONTACT_ID }, { full_name: 'Juan' }, undefined),
        ).rejects.toEqual(
            new AppError(CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR, HttpStatusCodes.NOT_FOUND.code),
        );

        expect(mockedUpdateContact).not.toHaveBeenCalled();
        expect(mockedUploadFile).not.toHaveBeenCalled();
        expect(mockedDeleteFile).not.toHaveBeenCalled();
    });

    it('sube nuevo avatar y elimina el avatar anterior si existe key válida', async () => {
        const avatar = buildAvatarMock();

        mockedFindById.mockResolvedValue(
            buildContactRow({
                profile_image: 'https://cdn.test/old-avatar.png',
            }),
        );
        mockedKeyFromS3Url.mockReturnValue('public/contacts/avatars/old-avatar.png');
        mockedDeleteFile.mockResolvedValue(buildDeleteFileResult());
        mockedUploadFile.mockResolvedValue(buildUploadedFileResult());
        mockedUpdateContact.mockResolvedValue();

        await updateService(WORKSPACE_ID, { id: CONTACT_ID }, { full_name: 'Juan Pérez' }, avatar);

        expect(mockedKeyFromS3Url).toHaveBeenCalledWith('https://cdn.test/old-avatar.png');
        expect(mockedDeleteFile).toHaveBeenCalledWith('public/contacts/avatars/old-avatar.png');
        expect(mockedUploadFile).toHaveBeenCalledWith(avatar, 'public/contacts/avatars');

        expect(mockedUpdateContact).toHaveBeenCalledWith({
            id: CONTACT_ID,
            workspace_id: WORKSPACE_ID,
            data: {
                full_name: 'Juan Pérez',
                profile_image: 'https://cdn.test/avatar.png',
            },
            custom_fields: undefined,
            tag_ids: undefined,
        });
    });

    it('sube nuevo avatar sin intentar eliminar si el contacto no tenía avatar previo', async () => {
        const avatar = buildAvatarMock();

        mockedFindById.mockResolvedValue(buildContactRow({ profile_image: null }));
        mockedUploadFile.mockResolvedValue(buildUploadedFileResult());
        mockedUpdateContact.mockResolvedValue();

        await updateService(WORKSPACE_ID, { id: CONTACT_ID }, {}, avatar);

        expect(mockedKeyFromS3Url).not.toHaveBeenCalled();
        expect(mockedDeleteFile).not.toHaveBeenCalled();
        expect(mockedUploadFile).toHaveBeenCalledWith(avatar, 'public/contacts/avatars');

        expect(mockedUpdateContact).toHaveBeenCalledWith({
            id: CONTACT_ID,
            workspace_id: WORKSPACE_ID,
            data: {
                profile_image: 'https://cdn.test/avatar.png',
            },
            custom_fields: undefined,
            tag_ids: undefined,
        });
    });

    it('elimina avatar cuando remove_avatar es true', async () => {
        mockedFindById.mockResolvedValue(
            buildContactRow({
                profile_image: 'https://cdn.test/old-avatar.png',
            }),
        );
        mockedKeyFromS3Url.mockReturnValue('public/contacts/avatars/old-avatar.png');
        mockedDeleteFile.mockResolvedValue(buildDeleteFileResult());
        mockedUpdateContact.mockResolvedValue();

        await updateService(WORKSPACE_ID, { id: CONTACT_ID }, { remove_avatar: true }, undefined);

        expect(mockedDeleteFile).toHaveBeenCalledWith('public/contacts/avatars/old-avatar.png');
        expect(mockedUploadFile).not.toHaveBeenCalled();

        expect(mockedUpdateContact).toHaveBeenCalledWith({
            id: CONTACT_ID,
            workspace_id: WORKSPACE_ID,
            data: {
                profile_image: null,
            },
            custom_fields: undefined,
            tag_ids: undefined,
        });
    });

    it('valida tag_ids contra el workspace antes de actualizar', async () => {
        mockedFindById.mockResolvedValue(buildContactRow());
        mockedAssertContactTagIdsForWorkspace.mockResolvedValue();
        mockedUpdateContact.mockResolvedValue();

        await updateService(
            WORKSPACE_ID,
            { id: CONTACT_ID },
            {
                tag_ids: [TAG_ID],
            },
            undefined,
        );

        expect(mockedAssertContactTagIdsForWorkspace).toHaveBeenCalledWith(WORKSPACE_ID, [TAG_ID]);

        expect(mockedUpdateContact).toHaveBeenCalledWith({
            id: CONTACT_ID,
            workspace_id: WORKSPACE_ID,
            data: {},
            custom_fields: undefined,
            tag_ids: [TAG_ID],
        });
    });

    it('propaga error si la validación de tags falla', async () => {
        mockedFindById.mockResolvedValue(buildContactRow());
        mockedAssertContactTagIdsForWorkspace.mockRejectedValue(new Error('invalid tags'));

        await expect(
            updateService(
                WORKSPACE_ID,
                { id: CONTACT_ID },
                {
                    tag_ids: [TAG_ID],
                },
                undefined,
            ),
        ).rejects.toThrow('invalid tags');

        expect(mockedUpdateContact).not.toHaveBeenCalled();
    });
});