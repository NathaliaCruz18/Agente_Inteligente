import { ZodError } from 'zod';
import { GetListSchema } from '../domain/get_list.schema';

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';

describe('GetListSchema', () => {
    it('valida un id de conversación UUID válido', () => {
        const result = GetListSchema.parse({
            id: CONVERSATION_ID,
        });

        expect(result).toEqual({
            id: CONVERSATION_ID,
        });
    });

    it('rechaza un id de conversación con formato inválido', () => {
        expect(() =>
            GetListSchema.parse({
                id: 'invalid-id',
            }),
        ).toThrow(ZodError);
    });
});