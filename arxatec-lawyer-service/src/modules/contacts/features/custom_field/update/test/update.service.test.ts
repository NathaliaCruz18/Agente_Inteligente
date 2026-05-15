import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
    findCustomFieldByTitleExcludingId,
    findCustomFieldInWorkspace,
    updateCustomFieldRow,
    type CustomFieldLookupRow,
} from '../data/update.repository';
import { updateCustomFieldService } from '../presentation/update.service';

jest.mock('../data/update.repository', () => ({
    findCustomFieldInWorkspace: jest.fn(),
    findCustomFieldByTitleExcludingId: jest.fn(),
    updateCustomFieldRow: jest.fn(),
}));

const mockedFindCustomFieldInWorkspace = jest.mocked(findCustomFieldInWorkspace);
const mockedFindCustomFieldByTitleExcludingId = jest.mocked(findCustomFieldByTitleExcludingId);
const mockedUpdateCustomFieldRow = jest.mocked(updateCustomFieldRow);

type UpdatedCustomField = Awaited<ReturnType<typeof updateCustomFieldRow>>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';
const FIELD_ID = '550e8400-e29b-41d4-a716-446655440002';
const DUPLICATE_FIELD_ID = '550e8400-e29b-41d4-a716-446655440003';

describe('updateCustomFieldService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza el custom field cuando pertenece a un contacto activo del workspace', async () => {
        const field: CustomFieldLookupRow = {
            id: FIELD_ID,
        };

        const updatedAt = new Date('2026-01-01T00:00:00.000Z');

        const updated: UpdatedCustomField = {
            id: FIELD_ID,
            type: 'text',
            title: 'Empresa',
            description: 'Empresa donde trabaja',
            value: 'Arxatec',
            created_at: updatedAt,
        };

        mockedFindCustomFieldInWorkspace.mockResolvedValue(field);
        mockedFindCustomFieldByTitleExcludingId.mockResolvedValue(null);
        mockedUpdateCustomFieldRow.mockResolvedValue(updated);

        const result = await updateCustomFieldService(
            WORKSPACE_ID,
            {
                id: CONTACT_ID,
                field_id: FIELD_ID,
            },
            {
                type: 'text',
                title: ' Empresa ',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
            },
        );

        expect(mockedFindCustomFieldInWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindCustomFieldInWorkspace).toHaveBeenCalledWith(
            FIELD_ID,
            CONTACT_ID,
            WORKSPACE_ID,
        );

        expect(mockedFindCustomFieldByTitleExcludingId).toHaveBeenCalledTimes(1);
        expect(mockedFindCustomFieldByTitleExcludingId).toHaveBeenCalledWith(
            CONTACT_ID,
            'Empresa',
            FIELD_ID,
        );

        expect(mockedUpdateCustomFieldRow).toHaveBeenCalledTimes(1);
        expect(mockedUpdateCustomFieldRow).toHaveBeenCalledWith(FIELD_ID, {
            type: 'text',
            title: 'Empresa',
            description: 'Empresa donde trabaja',
            value: 'Arxatec',
        });

        expect(result).toEqual(updated);
    });

    it('actualiza description a null cuando no se envía description', async () => {
        const field: CustomFieldLookupRow = {
            id: FIELD_ID,
        };

        const updated: UpdatedCustomField = {
            id: FIELD_ID,
            type: 'checkbox',
            title: 'Acepta comunicaciones',
            description: null,
            value: null,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedFindCustomFieldInWorkspace.mockResolvedValue(field);
        mockedFindCustomFieldByTitleExcludingId.mockResolvedValue(null);
        mockedUpdateCustomFieldRow.mockResolvedValue(updated);

        const result = await updateCustomFieldService(
            WORKSPACE_ID,
            {
                id: CONTACT_ID,
                field_id: FIELD_ID,
            },
            {
                type: 'checkbox',
                title: 'Acepta comunicaciones',
            },
        );

        expect(mockedUpdateCustomFieldRow).toHaveBeenCalledWith(FIELD_ID, {
            type: 'checkbox',
            title: 'Acepta comunicaciones',
            description: null,
            value: undefined,
        });

        expect(result).toEqual(updated);
    });

    it('lanza AppError 404 si el custom field no existe o no pertenece al contacto/workspace', async () => {
        mockedFindCustomFieldInWorkspace.mockResolvedValue(null);

        let caughtError: unknown;

        try {
            await updateCustomFieldService(
                WORKSPACE_ID,
                {
                    id: CONTACT_ID,
                    field_id: FIELD_ID,
                },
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
            message: CONTACTS_MESSAGES.CUSTOM_FIELD_NOT_FOUND_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindCustomFieldByTitleExcludingId).not.toHaveBeenCalled();
        expect(mockedUpdateCustomFieldRow).not.toHaveBeenCalled();
    });

    it('lanza AppError 409 si otro custom field tiene el mismo título', async () => {
        const field: CustomFieldLookupRow = {
            id: FIELD_ID,
        };

        const duplicate: CustomFieldLookupRow = {
            id: DUPLICATE_FIELD_ID,
        };

        mockedFindCustomFieldInWorkspace.mockResolvedValue(field);
        mockedFindCustomFieldByTitleExcludingId.mockResolvedValue(duplicate);

        let caughtError: unknown;

        try {
            await updateCustomFieldService(
                WORKSPACE_ID,
                {
                    id: CONTACT_ID,
                    field_id: FIELD_ID,
                },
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

        expect(mockedUpdateCustomFieldRow).not.toHaveBeenCalled();
    });

    it('propaga el error si falla updateCustomFieldRow', async () => {
        const field: CustomFieldLookupRow = {
            id: FIELD_ID,
        };

        mockedFindCustomFieldInWorkspace.mockResolvedValue(field);
        mockedFindCustomFieldByTitleExcludingId.mockResolvedValue(null);
        mockedUpdateCustomFieldRow.mockRejectedValue(new Error('update failed'));

        await expect(
            updateCustomFieldService(
                WORKSPACE_ID,
                {
                    id: CONTACT_ID,
                    field_id: FIELD_ID,
                },
                {
                    type: 'number',
                    title: 'Monto',
                    value: '1000',
                },
            ),
        ).rejects.toThrow('update failed');

        expect(mockedUpdateCustomFieldRow).toHaveBeenCalledTimes(1);
        expect(mockedUpdateCustomFieldRow).toHaveBeenCalledWith(FIELD_ID, {
            type: 'number',
            title: 'Monto',
            description: null,
            value: '1000',
        });
    });
});