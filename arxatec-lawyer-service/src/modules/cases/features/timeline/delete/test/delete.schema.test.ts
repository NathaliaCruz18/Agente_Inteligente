import { ZodError } from 'zod';

import { CASE_TIMELINE_MESSAGES } from '../../../../../../constants';
import { DeleteSchema } from '../domain/delete.schema';

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CASE_TIMELINE_ID = '550e8400-e29b-41d4-a716-446655440001';

describe('DeleteSchema', () => {
    it('acepta payload válido', () => {
        const result = DeleteSchema.parse({
            case_id: CASE_ID,
            case_timeline_id: CASE_TIMELINE_ID,
        });

        expect(result).toEqual({
            case_id: CASE_ID,
            case_timeline_id: CASE_TIMELINE_ID,
        });
    });

    it('lanza ZodError cuando case_id no es UUID', () => {
        expect(() =>
            DeleteSchema.parse({
                case_id: 'case-1',
                case_timeline_id: CASE_TIMELINE_ID,
            }),
        ).toThrow(ZodError);
    });

    it('usa mensaje correcto cuando case_id no es UUID', () => {
        const result = DeleteSchema.safeParse({
            case_id: 'case-1',
            case_timeline_id: CASE_TIMELINE_ID,
        });

        expect(result.success).toBe(false);

        if (!result.success) {
            expect(result.error.issues[0]?.message).toBe(
                CASE_TIMELINE_MESSAGES.CASE_ID_INVALID_FORMAT,
            );
        }
    });

    it('lanza ZodError cuando case_timeline_id no es UUID', () => {
        expect(() =>
            DeleteSchema.parse({
                case_id: CASE_ID,
                case_timeline_id: 'timeline-1',
            }),
        ).toThrow(ZodError);
    });

    it('usa mensaje correcto cuando case_timeline_id no es UUID', () => {
        const result = DeleteSchema.safeParse({
            case_id: CASE_ID,
            case_timeline_id: 'timeline-1',
        });

        expect(result.success).toBe(false);

        if (!result.success) {
            expect(result.error.issues[0]?.message).toBe(
                CASE_TIMELINE_MESSAGES.TIMELINE_ID_INVALID_FORMAT,
            );
        }
    });
});