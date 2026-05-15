import { CONTACTS_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import { findById } from '../data/get.repository';
import { getService } from '../presentation/get.service';

jest.mock('../data/get.repository', () => ({
    findById: jest.fn(),
}));

const mockedFindById = jest.mocked(findById);

type ContactRow = NonNullable<Awaited<ReturnType<typeof findById>>>;

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440001';
const CUSTOM_FIELD_ID = '550e8400-e29b-41d4-a716-446655440002';
const TAG_ID = '550e8400-e29b-41d4-a716-446655440003';

describe('getService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna el detalle del contacto mapeando tags y custom_fields', async () => {
        const createdAt = new Date('2026-01-01T00:00:00.000Z');
        const customFieldCreatedAt = new Date('2026-01-02T00:00:00.000Z');

        const contact: ContactRow = {
            id: CONTACT_ID,
            profile_image: 'https://cdn.test/profile.png',
            full_name: 'Juan Pérez',
            email: 'juan@test.com',
            phone: '987654321',
            dni: '12345678',
            created_at: createdAt,
            archived: false,
            is_draft: false,
            tags: [
                {
                    id: TAG_ID,
                    name: 'Cliente VIP',
                    color: 'blue',
                },
            ],
            custom_fields: [
                {
                    id: CUSTOM_FIELD_ID,
                    type: 'text',
                    title: 'Empresa',
                    description: 'Empresa donde trabaja',
                    value: 'Arxatec',
                    created_at: customFieldCreatedAt,
                },
            ],
        };

        mockedFindById.mockResolvedValue(contact);

        const result = await getService(CONTACT_ID, WORKSPACE_ID);

        expect(mockedFindById).toHaveBeenCalledTimes(1);
        expect(mockedFindById).toHaveBeenCalledWith(CONTACT_ID, WORKSPACE_ID);

        expect(result).toEqual({
            id: CONTACT_ID,
            profile_image: 'https://cdn.test/profile.png',
            full_name: 'Juan Pérez',
            email: 'juan@test.com',
            phone: '987654321',
            dni: '12345678',
            created_at: createdAt,
            archived: false,
            is_draft: false,
            tags: [
                {
                    id: TAG_ID,
                    name: 'Cliente VIP',
                    color: 'blue',
                },
            ],
            custom_fields: [
                {
                    id: CUSTOM_FIELD_ID,
                    type: 'text',
                    title: 'Empresa',
                    description: 'Empresa donde trabaja',
                    value: 'Arxatec',
                    created_at: customFieldCreatedAt,
                },
            ],
        });
    });

    it('retorna correctamente campos null y arreglos vacíos', async () => {
        const createdAt = new Date('2026-01-01T00:00:00.000Z');

        const contact: ContactRow = {
            id: CONTACT_ID,
            profile_image: null,
            full_name: 'María López',
            email: null,
            phone: null,
            dni: null,
            created_at: createdAt,
            archived: false,
            is_draft: true,
            tags: [],
            custom_fields: [],
        };

        mockedFindById.mockResolvedValue(contact);

        const result = await getService(CONTACT_ID, WORKSPACE_ID);

        expect(result).toEqual({
            id: CONTACT_ID,
            profile_image: null,
            full_name: 'María López',
            email: null,
            phone: null,
            dni: null,
            created_at: createdAt,
            archived: false,
            is_draft: true,
            tags: [],
            custom_fields: [],
        });
    });

    it('lanza AppError 404 cuando el contacto no existe en el workspace', async () => {
        mockedFindById.mockResolvedValue(null);

        let caughtError: unknown;

        try {
            await getService(CONTACT_ID, WORKSPACE_ID);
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
    });
});