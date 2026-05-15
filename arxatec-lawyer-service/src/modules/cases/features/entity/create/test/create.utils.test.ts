import { normalizeReferences } from '../utils';
import type { CreatePayload } from '../domain/create.payload';
import { ENTITY_ROLES } from '../../../../../../types';

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440001';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440002';

function createPayload(overrides: Partial<CreatePayload> = {}): CreatePayload {
    return {
        case_id: CASE_ID,
        name: 'Juan Pérez',
        description: 'Persona mencionada en el expediente.',
        alias: [],
        rol: ENTITY_ROLES[0],
        references: [],
        ...overrides,
    };
}

describe('normalizeReferences', () => {
    it('retorna arrays vacíos cuando references no existe', () => {
        const payload = createPayload({
            references: [],
        });

        const result = normalizeReferences(payload);

        expect(result).toEqual({
            reference_file_ids: [],
            reference_pages: [],
        });
    });

    it('normaliza page a 0 cuando la referencia no trae page', () => {
        const payload = createPayload({
            references: [{ file_id: FILE_ID_ONE }],
        });

        const result = normalizeReferences(payload);

        expect(result).toEqual({
            reference_file_ids: [FILE_ID_ONE],
            reference_pages: [0],
        });
    });

    it('elimina duplicados por file_id y page conservando el orden', () => {
        const payload = createPayload({
            references: [
                { file_id: FILE_ID_ONE, page: 1 },
                { file_id: FILE_ID_ONE, page: 1 },
                { file_id: FILE_ID_ONE, page: 2 },
                { file_id: FILE_ID_TWO },
                { file_id: FILE_ID_TWO },
            ],
        });

        const result = normalizeReferences(payload);

        expect(result).toEqual({
            reference_file_ids: [FILE_ID_ONE, FILE_ID_ONE, FILE_ID_TWO],
            reference_pages: [1, 2, 0],
        });
    });
});