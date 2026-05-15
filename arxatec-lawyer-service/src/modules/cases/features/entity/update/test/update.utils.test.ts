import type { UpdatePayload } from '../domain/update.payload';
import { normalizeReferences } from '../utils';

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440101';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440102';

function buildPayload(overrides: Partial<UpdatePayload> = {}): UpdatePayload {
    return {
        case_id: CASE_ID,
        entity_id: ENTITY_ID,
        name: 'Juan Pérez',
        ...overrides,
    };
}

describe('normalizeReferences', () => {
    it('retorna arrays vacíos cuando references no viene en el payload', () => {
        const payload = buildPayload();

        const result = normalizeReferences(payload);

        expect(result).toEqual({
            reference_file_ids: [],
            reference_pages: [],
        });
    });

    it('normaliza references con file_id y page', () => {
        const payload = buildPayload({
            references: [
                {
                    file_id: FILE_ID_ONE,
                    page: 3,
                },
                {
                    file_id: FILE_ID_TWO,
                    page: 7,
                },
            ],
        });

        const result = normalizeReferences(payload);

        expect(result).toEqual({
            reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
            reference_pages: [3, 7],
        });
    });

    it('usa page 0 cuando la referencia no tiene page', () => {
        const payload = buildPayload({
            references: [
                {
                    file_id: FILE_ID_ONE,
                },
            ],
        });

        const result = normalizeReferences(payload);

        expect(result).toEqual({
            reference_file_ids: [FILE_ID_ONE],
            reference_pages: [0],
        });
    });

    it('elimina referencias duplicadas por file_id y page', () => {
        const payload = buildPayload({
            references: [
                {
                    file_id: FILE_ID_ONE,
                    page: 4,
                },
                {
                    file_id: FILE_ID_ONE,
                    page: 4,
                },
                {
                    file_id: FILE_ID_ONE,
                    page: 5,
                },
            ],
        });

        const result = normalizeReferences(payload);

        expect(result).toEqual({
            reference_file_ids: [FILE_ID_ONE, FILE_ID_ONE],
            reference_pages: [4, 5],
        });
    });

    it('considera como duplicadas las referencias sin page usando page 0', () => {
        const payload = buildPayload({
            references: [
                {
                    file_id: FILE_ID_ONE,
                },
                {
                    file_id: FILE_ID_ONE,
                },
            ],
        });

        const result = normalizeReferences(payload);

        expect(result).toEqual({
            reference_file_ids: [FILE_ID_ONE],
            reference_pages: [0],
        });
    });
});