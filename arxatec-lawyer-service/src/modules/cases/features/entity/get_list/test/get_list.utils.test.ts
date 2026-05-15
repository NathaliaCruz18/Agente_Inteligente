import type { CaseEntity } from '../../../../../../types';
import { ENTITY_ROLES } from '../../../../../../types';
import { mapEntityWithReferences } from '../utils';

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440101';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440102';

function buildEntity(overrides: Partial<CaseEntity> = {}): CaseEntity {
    return {
        id: ENTITY_ID,
        case_id: CASE_ID,
        workspace_id: WORKSPACE_ID,
        name: 'Juan Pérez',
        description: 'Persona mencionada en el expediente.',
        alias: ['JP'],
        rol: ENTITY_ROLES[0],
        reference_file_ids: [],
        reference_pages: [],
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-02T00:00:00.000Z'),
        ...overrides,
    };
}

describe('mapEntityWithReferences', () => {
    it('retorna references vacío cuando no hay referencias', () => {
        const entity = buildEntity();
        const fileNamesById = new Map<string, string>();

        const result = mapEntityWithReferences(entity, fileNamesById);

        const {
            reference_file_ids: _referenceFileIds,
            reference_pages: _referencePages,
            ...entityWithoutRawReferences
        } = entity;

        expect(result).toEqual({
            ...entityWithoutRawReferences,
            references: [],
        });

        expect(result).not.toHaveProperty('reference_file_ids');
        expect(result).not.toHaveProperty('reference_pages');
    });

    it('mapea referencias con file_name y page', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
            reference_pages: [3, 7],
        });

        const fileNamesById = new Map<string, string>([
            [FILE_ID_ONE, 'demanda.pdf'],
            [FILE_ID_TWO, 'anexo.pdf'],
        ]);

        const result = mapEntityWithReferences(entity, fileNamesById);

        expect(result.references).toEqual([
            {
                file_id: FILE_ID_ONE,
                file_name: 'demanda.pdf',
                page: 3,
            },
            {
                file_id: FILE_ID_TWO,
                file_name: 'anexo.pdf',
                page: 7,
            },
        ]);
    });

    it('usa file_name null cuando el archivo no existe en el mapa', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE],
            reference_pages: [2],
        });

        const fileNamesById = new Map<string, string>();

        const result = mapEntityWithReferences(entity, fileNamesById);

        expect(result.references).toEqual([
            {
                file_id: FILE_ID_ONE,
                file_name: null,
                page: 2,
            },
        ]);
    });

    it('omite page cuando la página es 0', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE],
            reference_pages: [0],
        });

        const fileNamesById = new Map<string, string>([[FILE_ID_ONE, 'demanda.pdf']]);

        const result = mapEntityWithReferences(entity, fileNamesById);

        expect(result.references).toEqual([
            {
                file_id: FILE_ID_ONE,
                file_name: 'demanda.pdf',
            },
        ]);
    });

    it('usa la longitud menor entre reference_file_ids y reference_pages', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
            reference_pages: [5],
        });

        const fileNamesById = new Map<string, string>([
            [FILE_ID_ONE, 'demanda.pdf'],
            [FILE_ID_TWO, 'anexo.pdf'],
        ]);

        const result = mapEntityWithReferences(entity, fileNamesById);

        expect(result.references).toEqual([
            {
                file_id: FILE_ID_ONE,
                file_name: 'demanda.pdf',
                page: 5,
            },
        ]);
    });

    it('no expone reference_file_ids ni reference_pages en el resultado', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE],
            reference_pages: [1],
        });

        const fileNamesById = new Map<string, string>([[FILE_ID_ONE, 'demanda.pdf']]);

        const result = mapEntityWithReferences(entity, fileNamesById);

        expect(result).not.toHaveProperty('reference_file_ids');
        expect(result).not.toHaveProperty('reference_pages');
    });
});