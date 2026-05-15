import {
    normName,
    normalizeReferences,
    normalizeRefPairs,
    uniqStrings,
} from '../utils';

const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440101';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440102';

describe('detect_sync utils', () => {
    describe('normName', () => {
        it('normaliza espacios y convierte a minúsculas', () => {
            const result = normName('  Juan    Pérez  ');

            expect(result).toBe('juan pérez');
        });
    });

    describe('uniqStrings', () => {
        it('recorta, elimina vacíos y deduplica ignorando mayúsculas', () => {
            const result = uniqStrings([' JP ', '', 'jp', 'Demandante', ' demandante ', 'Juan']);

            expect(result).toEqual(['JP', 'Demandante', 'Juan']);
        });
    });

    describe('normalizeRefPairs', () => {
        it('normaliza pares file_id/page usando la longitud menor', () => {
            const result = normalizeRefPairs([FILE_ID_ONE, FILE_ID_TWO], [2]);

            expect(result).toEqual({
                reference_file_ids: [FILE_ID_ONE],
                reference_pages: [2],
            });
        });

        it('elimina pares duplicados por file_id y page', () => {
            const result = normalizeRefPairs(
                [FILE_ID_ONE, FILE_ID_ONE, FILE_ID_ONE],
                [3, 3, 4],
            );

            expect(result).toEqual({
                reference_file_ids: [FILE_ID_ONE, FILE_ID_ONE],
                reference_pages: [3, 4],
            });
        });
    });

    describe('normalizeReferences', () => {
        it('usa references cuando vienen referencias explícitas', () => {
            const result = normalizeReferences(FILE_ID_TWO, [
                {
                    file_id: FILE_ID_ONE,
                    page: 5,
                },
            ]);

            expect(result).toEqual({
                reference_file_ids: [FILE_ID_ONE],
                reference_pages: [5],
            });
        });

        it('usa file_id_fallback cuando no hay references', () => {
            const result = normalizeReferences(FILE_ID_ONE, []);

            expect(result).toEqual({
                reference_file_ids: [FILE_ID_ONE],
                reference_pages: [0],
            });
        });

        it('retorna arrays vacíos cuando no hay references ni fallback', () => {
            const result = normalizeReferences(undefined, []);

            expect(result).toEqual({
                reference_file_ids: [],
                reference_pages: [],
            });
        });

        it('deduplica references por file_id y page', () => {
            const result = normalizeReferences(undefined, [
                {
                    file_id: FILE_ID_ONE,
                    page: 6,
                },
                {
                    file_id: FILE_ID_ONE,
                    page: 6,
                },
                {
                    file_id: FILE_ID_ONE,
                    page: null,
                },
            ]);

            expect(result).toEqual({
                reference_file_ids: [FILE_ID_ONE, FILE_ID_ONE],
                reference_pages: [6, 0],
            });
        });
    });
});