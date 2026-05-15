import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { findNonArchivedContactForWorkspace } from '../../shared/data/shared.repository';
import {
    createCustomFieldRow,
    findCustomFieldByTitleForContact,
} from '../data/create.repository';
import { createCustomFieldService } from '../presentation/create.service';

jest.mock('../../shared/data/shared.repository', () => ({
    findNonArchivedContactForWorkspace: jest.fn(),
}));

jest.mock('../data/create.repository', () => ({
    createCustomFieldRow: jest.fn(),
    findCustomFieldByTitleForContact: jest.fn(),
}));

const mockedFindNonArchivedContactForWorkspace = jest.mocked(
    findNonArchivedContactForWorkspace,
);
const mockedFindCustomFieldByTitleForContact = jest.mocked(
    findCustomFieldByTitleForContact,
);
const mockedCreateCustomFieldRow = jest.mocked(createCustomFieldRow);

type NonArchivedContact = NonNullable<
    Awaited<ReturnType<typeof findNonArchivedContactForWorkspace>>
>;
type CreatedCustomField = Awaited<ReturnType<typeof createCustomFieldRow>>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';
const CUSTOM_FIELD_ID = '550e8400-e29b-41d4-a716-446655440002';

describe('createCustomFieldService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea un custom field cuando el contacto no está archivado y el título no está duplicado', async () => {
        const contact: NonArchivedContact = {
            id: CONTACT_ID,
            is_draft: false,
        };

        const createdAt = new Date('2026-01-01T00:00:00.000Z');

        const created: CreatedCustomField = {
            id: CUSTOM_FIELD_ID,
            type: 'text',
            title: 'Empresa',
            description: 'Empresa donde trabaja',
            value: 'Arxatec',
            created_at: createdAt,
        };

        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(contact);
        mockedFindCustomFieldByTitleForContact.mockResolvedValue(null);
        mockedCreateCustomFieldRow.mockResolvedValue(created);

        const result = await createCustomFieldService(
            WORKSPACE_ID,
            { id: CONTACT_ID },
            {
                type: 'text',
                title: ' Empresa ',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
            },
        );

        expect(mockedFindNonArchivedContactForWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindNonArchivedContactForWorkspace).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(mockedFindCustomFieldByTitleForContact).toHaveBeenCalledTimes(1);
        expect(mockedFindCustomFieldByTitleForContact).toHaveBeenCalledWith(
            CONTACT_ID,
            'Empresa',
        );

        expect(mockedCreateCustomFieldRow).toHaveBeenCalledTimes(1);
        expect(mockedCreateCustomFieldRow).toHaveBeenCalledWith({
            contact_id: CONTACT_ID,
            type: 'text',
            title: 'Empresa',
            description: 'Empresa donde trabaja',
            value: 'Arxatec',
        });

        expect(result).toEqual(created);
    });

    it('permite crear custom field en un contacto draft no archivado', async () => {
        const contact: NonArchivedContact = {
            id: CONTACT_ID,
            is_draft: true,
        };

        const created: CreatedCustomField = {
            id: CUSTOM_FIELD_ID,
            type: 'text',
            title: 'Empresa',
            description: null,
            value: 'Arxatec',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(contact);
        mockedFindCustomFieldByTitleForContact.mockResolvedValue(null);
        mockedCreateCustomFieldRow.mockResolvedValue(created);

        const result = await createCustomFieldService(
            WORKSPACE_ID,
            { id: CONTACT_ID },
            {
                type: 'text',
                title: 'Empresa',
                value: 'Arxatec',
            },
        );

        expect(mockedFindNonArchivedContactForWorkspace).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(mockedCreateCustomFieldRow).toHaveBeenCalledWith({
            contact_id: CONTACT_ID,
            type: 'text',
            title: 'Empresa',
            description: null,
            value: 'Arxatec',
        });

        expect(result).toEqual(created);
    });

    it('crea un custom field con description y value normalizados a null cuando no se envían', async () => {
        const contact: NonArchivedContact = {
            id: CONTACT_ID,
            is_draft: false,
        };

        const created: CreatedCustomField = {
            id: CUSTOM_FIELD_ID,
            type: 'checkbox',
            title: 'Acepta comunicaciones',
            description: null,
            value: null,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(contact);
        mockedFindCustomFieldByTitleForContact.mockResolvedValue(null);
        mockedCreateCustomFieldRow.mockResolvedValue(created);

        const result = await createCustomFieldService(
            WORKSPACE_ID,
            { id: CONTACT_ID },
            {
                type: 'checkbox',
                title: 'Acepta comunicaciones',
            },
        );

        expect(mockedCreateCustomFieldRow).toHaveBeenCalledWith({
            contact_id: CONTACT_ID,
            type: 'checkbox',
            title: 'Acepta comunicaciones',
            description: null,
            value: null,
        });

        expect(result).toEqual(created);
    });

    it('lanza AppError 404 si el contacto no existe, no pertenece al workspace o está archivado', async () => {
        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(null);

        let caughtError: unknown;

        try {
            await createCustomFieldService(
                WORKSPACE_ID,
                { id: CONTACT_ID },
                {
                    type: 'text',
                    title: 'Empresa',
                },
            );
        } catch (error) {
            caughtError = error;
        }

        expect(caughtError).toBeInstanceOf(AppError);
        expect(caughtError).toMatchObject({
            message: CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindCustomFieldByTitleForContact).not.toHaveBeenCalled();
        expect(mockedCreateCustomFieldRow).not.toHaveBeenCalled();
    });

    it('lanza AppError 409 si ya existe un custom field con el mismo título', async () => {
        const contact: NonArchivedContact = {
            id: CONTACT_ID,
            is_draft: false,
        };

        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(contact);
        mockedFindCustomFieldByTitleForContact.mockResolvedValue({
            id: CUSTOM_FIELD_ID,
        });

        let caughtError: unknown;

        try {
            await createCustomFieldService(
                WORKSPACE_ID,
                { id: CONTACT_ID },
                {
                    type: 'text',
                    title: 'Empresa',
                },
            );
        } catch (error) {
            caughtError = error;
        }

        expect(caughtError).toBeInstanceOf(AppError);
        expect(caughtError).toMatchObject({
            message: CONTACTS_MESSAGES.CUSTOM_FIELD_DUPLICATE_TITLE_ERROR,
            statusCode: HttpStatusCodes.CONFLICT.code,
        });

        expect(mockedCreateCustomFieldRow).not.toHaveBeenCalled();
    });

    it('propaga el error si falla createCustomFieldRow', async () => {
        const contact: NonArchivedContact = {
            id: CONTACT_ID,
            is_draft: false,
        };

        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(contact);
        mockedFindCustomFieldByTitleForContact.mockResolvedValue(null);
        mockedCreateCustomFieldRow.mockRejectedValue(new Error('create failed'));

        await expect(
            createCustomFieldService(
                WORKSPACE_ID,
                { id: CONTACT_ID },
                {
                    type: 'number',
                    title: 'Monto',
                    value: '1000',
                },
            ),
        ).rejects.toThrow('create failed');

        expect(mockedCreateCustomFieldRow).toHaveBeenCalledTimes(1);
    });
});