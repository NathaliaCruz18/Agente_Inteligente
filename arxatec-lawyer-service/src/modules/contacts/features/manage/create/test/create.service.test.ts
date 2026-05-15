import type { Express } from 'express';
import { Readable } from 'stream';

import { createService } from '../presentation/create.service';
import { createContact } from '../data/create.repository';
import { uploadFile } from '../../../../../../infrastructure';
import { assertContactTagIdsForWorkspace } from '../../../tags/shared/data/validate_tags.repository';
import type { PutObjectCommandOutput } from '@aws-sdk/client-s3';

jest.mock('../data/create.repository', () => ({
    createContact: jest.fn(),
}));

jest.mock('../../../../../../infrastructure', () => ({
    uploadFile: jest.fn(),
}));

jest.mock('../../../tags/shared/data/validate_tags.repository', () => ({
    assertContactTagIdsForWorkspace: jest.fn(),
}));

const mockedCreateContact = jest.mocked(createContact);
const mockedUploadFile = jest.mocked(uploadFile);
const mockedAssertContactTagIdsForWorkspace = jest.mocked(assertContactTagIdsForWorkspace);

function createAvatarFile(): Express.Multer.File {
    return {
        fieldname: 'avatar',
        originalname: 'avatar.png',
        encoding: '7bit',
        mimetype: 'image/png',
        size: 12,
        buffer: Buffer.from('avatar-file'),
        destination: '',
        filename: '',
        path: '',
        stream: Readable.from([]),
    };
}

describe('createService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea un contacto sin avatar, sin tags y con profile_image null', async () => {
        const request = {
            full_name: 'Juan Pérez',
            phone: '987654321',
            dni: '12345678',
            email: 'juan@test.com',
        };

        await createService(request, undefined, 'workspace-1');

        expect(mockedUploadFile).not.toHaveBeenCalled();
        expect(mockedAssertContactTagIdsForWorkspace).not.toHaveBeenCalled();

        expect(mockedCreateContact).toHaveBeenCalledWith({
            full_name: 'Juan Pérez',
            phone: '987654321',
            dni: '12345678',
            email: 'juan@test.com',
            profile_image: null,
            workspace_id: 'workspace-1',
            custom_fields: undefined,
            tag_ids: undefined,
        });
    });
    const uploadResponse: PutObjectCommandOutput = {
        $metadata: {
            httpStatusCode: 200,
        },
    };

    mockedUploadFile.mockResolvedValue({
        response: uploadResponse,
        url: 'https://cdn.test/avatar.png',
        key: 'public/contacts/avatars/avatar.png',
    });
    it('sube el avatar y crea el contacto con profile_image', async () => {
        const avatar = createAvatarFile();

        const request = {
            full_name: 'Ana Torres',
            phone: '987654322',
            dni: '87654321',
            email: 'ana@test.com',
        };

        const uploadResponse: PutObjectCommandOutput = {
            $metadata: {
                httpStatusCode: 200,
            },
        };

        mockedUploadFile.mockResolvedValue({
            response: uploadResponse,
            url: 'https://cdn.test/avatar.png',
            key: 'public/contacts/avatars/avatar.png',
        });

        await createService(request, avatar, 'workspace-1');

        expect(mockedUploadFile).toHaveBeenCalledWith(
            avatar,
            'public/contacts/avatars',
        );

        expect(mockedCreateContact).toHaveBeenCalledWith({
            full_name: 'Ana Torres',
            phone: '987654322',
            dni: '87654321',
            email: 'ana@test.com',
            profile_image: 'https://cdn.test/avatar.png',
            workspace_id: 'workspace-1',
            custom_fields: undefined,
            tag_ids: undefined,
        });
    });

    it('valida los tag_ids antes de crear el contacto', async () => {
        const request = {
            full_name: 'Carlos Ruiz',
            tag_ids: ['tag-1', 'tag-2'],
        };

        await createService(request, undefined, 'workspace-1');

        expect(mockedAssertContactTagIdsForWorkspace).toHaveBeenCalledWith(
            'workspace-1',
            ['tag-1', 'tag-2'],
        );

        expect(mockedCreateContact).toHaveBeenCalledWith({
            full_name: 'Carlos Ruiz',
            phone: undefined,
            dni: undefined,
            email: undefined,
            profile_image: null,
            workspace_id: 'workspace-1',
            custom_fields: undefined,
            tag_ids: ['tag-1', 'tag-2'],
        });
    });

    it('no crea el contacto si la validación de tags falla', async () => {
        const request = {
            full_name: 'Carlos Ruiz',
            tag_ids: ['tag-invalid'],
        };

        mockedAssertContactTagIdsForWorkspace.mockRejectedValue(
            new Error('invalid tags'),
        );

        await expect(
            createService(request, undefined, 'workspace-1'),
        ).rejects.toThrow('invalid tags');

        expect(mockedCreateContact).not.toHaveBeenCalled();
    });

    it('no crea el contacto si falla la subida del avatar', async () => {
        const avatar = createAvatarFile();

        const request = {
            full_name: 'Ana Torres',
        };

        mockedUploadFile.mockRejectedValue(new Error('upload failed'));

        await expect(
            createService(request, avatar, 'workspace-1'),
        ).rejects.toThrow('upload failed');

        expect(mockedAssertContactTagIdsForWorkspace).not.toHaveBeenCalled();
        expect(mockedCreateContact).not.toHaveBeenCalled();
    });
});