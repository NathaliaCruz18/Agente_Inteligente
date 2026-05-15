import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { findNonArchivedContactForWorkspace } from '../../shared/data/shared.repository';
import {
    listCustomFieldsByContact,
    type CustomFieldListRow,
} from '../data/get_list.repository';
import { getListCustomFieldsService } from '../presentation/get_list.service';

jest.mock('../../shared/data/shared.repository', () => ({
    findNonArchivedContactForWorkspace: jest.fn(),
}));

jest.mock('../data/get_list.repository', () => ({
    listCustomFieldsByContact: jest.fn(),
}));

const mockedFindNonArchivedContactForWorkspace = jest.mocked(
    findNonArchivedContactForWorkspace,
);
const mockedListCustomFieldsByContact = jest.mocked(listCustomFieldsByContact);

type NonArchivedContact = NonNullable<
    Awaited<ReturnType<typeof findNonArchivedContactForWorkspace>>
>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';
const FIELD_ID_ONE = '550e8400-e29b-41d4-a716-446655440002';
const FIELD_ID_TWO = '550e8400-e29b-41d4-a716-446655440003';

describe('getListCustomFieldsService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lista custom fields cuando el contacto no está archivado en el workspace', async () => {
        const contact: NonArchivedContact = {
            id: CONTACT_ID,
            is_draft: false,
        };

        const firstCreatedAt = new Date('2026-01-01T00:00:00.000Z');
        const secondCreatedAt = new Date('2026-01-02T00:00:00.000Z');

        const rows: CustomFieldListRow[] = [
            {
                id: FIELD_ID_ONE,
                type: 'text',
                title: 'Empresa',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
                created_at: firstCreatedAt,
            },
            {
                id: FIELD_ID_TWO,
                type: 'checkbox',
                title: 'Acepta comunicaciones',
                description: null,
                value: null,
                created_at: secondCreatedAt,
            },
        ];

        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(contact);
        mockedListCustomFieldsByContact.mockResolvedValue(rows);

        const result = await getListCustomFieldsService(WORKSPACE_ID, CONTACT_ID);

        expect(mockedFindNonArchivedContactForWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindNonArchivedContactForWorkspace).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(mockedListCustomFieldsByContact).toHaveBeenCalledTimes(1);
        expect(mockedListCustomFieldsByContact).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(result).toEqual({
            custom_fields: [
                {
                    id: FIELD_ID_ONE,
                    type: 'text',
                    title: 'Empresa',
                    description: 'Empresa donde trabaja',
                    value: 'Arxatec',
                    created_at: firstCreatedAt,
                },
                {
                    id: FIELD_ID_TWO,
                    type: 'checkbox',
                    title: 'Acepta comunicaciones',
                    description: null,
                    value: null,
                    created_at: secondCreatedAt,
                },
            ],
        });
    });

    it('permite listar custom fields de un contacto draft no archivado', async () => {
        const contact: NonArchivedContact = {
            id: CONTACT_ID,
            is_draft: true,
        };

        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(contact);
        mockedListCustomFieldsByContact.mockResolvedValue([]);

        const result = await getListCustomFieldsService(WORKSPACE_ID, CONTACT_ID);

        expect(mockedFindNonArchivedContactForWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindNonArchivedContactForWorkspace).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(mockedListCustomFieldsByContact).toHaveBeenCalledTimes(1);
        expect(mockedListCustomFieldsByContact).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(result).toEqual({
            custom_fields: [],
        });
    });

    it('retorna lista vacía cuando el contacto existe pero no tiene custom fields', async () => {
        const contact: NonArchivedContact = {
            id: CONTACT_ID,
            is_draft: false,
        };

        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(contact);
        mockedListCustomFieldsByContact.mockResolvedValue([]);

        const result = await getListCustomFieldsService(WORKSPACE_ID, CONTACT_ID);

        expect(result).toEqual({
            custom_fields: [],
        });

        expect(mockedListCustomFieldsByContact).toHaveBeenCalledTimes(1);
        expect(mockedListCustomFieldsByContact).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );
    });

    it('lanza AppError 404 si el contacto no existe, no pertenece al workspace o está archivado', async () => {
        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(null);

        let caughtError: unknown;

        try {
            await getListCustomFieldsService(WORKSPACE_ID, CONTACT_ID);
        } catch (error) {
            caughtError = error;
        }

        expect(caughtError).toBeInstanceOf(AppError);
        expect(caughtError).toMatchObject({
            message: CONTACTS_MESSAGES.CONTACT_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindNonArchivedContactForWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindNonArchivedContactForWorkspace).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(mockedListCustomFieldsByContact).not.toHaveBeenCalled();
    });

    it('propaga el error si falla listCustomFieldsByContact', async () => {
        const contact: NonArchivedContact = {
            id: CONTACT_ID,
            is_draft: false,
        };

        mockedFindNonArchivedContactForWorkspace.mockResolvedValue(contact);
        mockedListCustomFieldsByContact.mockRejectedValue(new Error('list failed'));

        await expect(
            getListCustomFieldsService(WORKSPACE_ID, CONTACT_ID),
        ).rejects.toThrow('list failed');

        expect(mockedListCustomFieldsByContact).toHaveBeenCalledTimes(1);
        expect(mockedListCustomFieldsByContact).toHaveBeenCalledWith(
            CONTACT_ID,
            WORKSPACE_ID,
        );
    });
});