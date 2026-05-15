import { ZodError } from 'zod';

import { CONTACTS_MESSAGES } from '../../../../../../constants';
import {
    ContactTagIdsOptionalFieldSchema,
    ContactTagIdsUpdateFieldSchema,
    parseContactTagIdsInput,
} from '../domain/tag_ids_field.schema';

const TAG_ID_ONE = '550e8400-e29b-41d4-a716-446655440000';
const TAG_ID_TWO = '660e8400-e29b-41d4-a716-446655440000';

describe('parseContactTagIdsInput', () => {
    it('retorna undefined cuando el valor está ausente o vacío', () => {
        expect(parseContactTagIdsInput(null)).toBeUndefined();
        expect(parseContactTagIdsInput('')).toBeUndefined();
        expect(parseContactTagIdsInput('   ')).toBeUndefined();
    });

    it('convierte un UUID string en arreglo', () => {
        expect(parseContactTagIdsInput(TAG_ID_ONE)).toEqual([TAG_ID_ONE]);
    });

    it('parsea un JSON string de arreglo y elimina duplicados', () => {
        const result = parseContactTagIdsInput(
            JSON.stringify([TAG_ID_ONE, TAG_ID_TWO, TAG_ID_ONE]),
        );

        expect(result).toEqual([TAG_ID_ONE, TAG_ID_TWO]);
    });

    it('elimina duplicados cuando recibe un arreglo', () => {
        const result = parseContactTagIdsInput([TAG_ID_ONE, TAG_ID_TWO, TAG_ID_ONE]);

        expect(result).toEqual([TAG_ID_ONE, TAG_ID_TWO]);
    });

    it('no oculta JSON malformado', () => {
        const result = parseContactTagIdsInput(`[${TAG_ID_ONE}`);

        expect(result).toBe(`[${TAG_ID_ONE}`);
    });

    it('no filtra silenciosamente valores no string dentro de un arreglo', () => {
        const result = parseContactTagIdsInput([TAG_ID_ONE, 123]);

        expect(result).toEqual([TAG_ID_ONE, 123]);
    });
});

describe('ContactTagIdsOptionalFieldSchema', () => {
    it('acepta campo ausente', () => {
        const result = ContactTagIdsOptionalFieldSchema.parse(null);

        expect(result).toBeUndefined();
    });

    it('acepta un UUID string individual', () => {
        const result = ContactTagIdsOptionalFieldSchema.parse(TAG_ID_ONE);

        expect(result).toEqual([TAG_ID_ONE]);
    });

    it('acepta un arreglo JSON en string', () => {
        const result = ContactTagIdsOptionalFieldSchema.parse(
            JSON.stringify([TAG_ID_ONE, TAG_ID_TWO]),
        );

        expect(result).toEqual([TAG_ID_ONE, TAG_ID_TWO]);
    });

    it('elimina UUIDs duplicados', () => {
        const result = ContactTagIdsOptionalFieldSchema.parse([
            TAG_ID_ONE,
            TAG_ID_TWO,
            TAG_ID_ONE,
        ]);

        expect(result).toEqual([TAG_ID_ONE, TAG_ID_TWO]);
    });

    it('rechaza UUID inválido', () => {
        const result = ContactTagIdsOptionalFieldSchema.safeParse(['tag-1']);

        expect(result.success).toBe(false);

        if (!result.success) {
            expect(result.error.issues[0]?.message).toBe(
                CONTACTS_MESSAGES.CONTACT_TAG_ID_INVALID_FORMAT_ERROR,
            );
        }
    });

    it('rechaza JSON malformado', () => {
        expect(() => ContactTagIdsOptionalFieldSchema.parse(`[${TAG_ID_ONE}`)).toThrow(ZodError);
    });

    it('rechaza JSON que no sea arreglo', () => {
        expect(() => ContactTagIdsOptionalFieldSchema.parse('{"tag_id":"x"}')).toThrow(ZodError);
    });

    it('rechaza arreglos con valores no string', () => {
        expect(() => ContactTagIdsOptionalFieldSchema.parse([TAG_ID_ONE, 123])).toThrow(ZodError);
    });

    it('rechaza más de 50 tags', () => {
        const tagIds = Array.from(
            { length: 51 },
            (_, index) => `550e8400-e29b-41d4-a716-${String(index).padStart(12, '0')}`,
        );

        expect(() => ContactTagIdsOptionalFieldSchema.parse(tagIds)).toThrow(ZodError);
    });
});

describe('ContactTagIdsUpdateFieldSchema', () => {
    it('usa la misma normalización para update', () => {
        const result = ContactTagIdsUpdateFieldSchema.parse(
            JSON.stringify([TAG_ID_ONE, TAG_ID_TWO, TAG_ID_ONE]),
        );

        expect(result).toEqual([TAG_ID_ONE, TAG_ID_TWO]);
    });
});