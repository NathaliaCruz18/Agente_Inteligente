import type { CaseEntity } from '../../../../../../types';
import { ENTITY_ROLES } from '../../../../../../types';
import { toEntityWithReferences } from '../utils';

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

describe('toEntityWithReferences', () => {
    it('agrega references vacío cuando no hay reference_file_ids ni reference_pages', () => {
        const entity = buildEntity();

        const result = toEntityWithReferences(entity);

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

    it('convierte reference_file_ids y reference_pages en references', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
            reference_pages: [3, 7],
        });

        const result = toEntityWithReferences(entity);

        expect(result.references).toEqual([
            {
                file_id: FILE_ID_ONE,
                page: 3,
            },
            {
                file_id: FILE_ID_TWO,
                page: 7,
            },
        ]);

        expect(result).not.toHaveProperty('reference_file_ids');
        expect(result).not.toHaveProperty('reference_pages');
    });

    it('omite page cuando el valor es 0', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE],
            reference_pages: [0],
        });

        const result = toEntityWithReferences(entity);

        expect(result.references).toEqual([
            {
                file_id: FILE_ID_ONE,
            },
        ]);

        expect(result).not.toHaveProperty('reference_file_ids');
        expect(result).not.toHaveProperty('reference_pages');
    });

    it('usa la longitud menor cuando los arrays tienen tamaños distintos', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE, FILE_ID_TWO],
            reference_pages: [5],
        });

        const result = toEntityWithReferences(entity);

        expect(result.references).toEqual([
            {
                file_id: FILE_ID_ONE,
                page: 5,
            },
        ]);

        expect(result).not.toHaveProperty('reference_file_ids');
        expect(result).not.toHaveProperty('reference_pages');
    });

    it('conserva los campos públicos de la entidad', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE],
            reference_pages: [1],
        });

        const result = toEntityWithReferences(entity);

        expect(result.id).toBe(entity.id);
        expect(result.case_id).toBe(entity.case_id);
        expect(result.workspace_id).toBe(entity.workspace_id);
        expect(result.name).toBe(entity.name);
        expect(result.description).toBe(entity.description);
        expect(result.alias).toEqual(entity.alias);
        expect(result.rol).toBe(entity.rol);
        expect(result.created_at).toBe(entity.created_at);
        expect(result.updated_at).toBe(entity.updated_at);

        expect(result).not.toHaveProperty('reference_file_ids');
        expect(result).not.toHaveProperty('reference_pages');
    });

    it('no expone reference_file_ids ni reference_pages en el resultado', () => {
        const entity = buildEntity({
            reference_file_ids: [FILE_ID_ONE],
            reference_pages: [3],
        });

        const result = toEntityWithReferences(entity);

        expect(result).not.toHaveProperty('reference_file_ids');
        expect(result).not.toHaveProperty('reference_pages');
        expect(result.references).toEqual([
            {
                file_id: FILE_ID_ONE,
                page: 3,
            },
        ]);
    });
});