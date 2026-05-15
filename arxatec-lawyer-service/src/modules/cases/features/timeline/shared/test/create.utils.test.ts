import crypto from 'crypto';

import { buildFingerprint, normalizeParticipants } from '../utils';

describe('case timeline create utils', () => {
    describe('normalizeParticipants', () => {
        it('recorta participantes y elimina valores vacíos', () => {
            const result = normalizeParticipants([
                ' Juan Pérez ',
                '',
                '   ',
                'María López',
            ]);

            expect(result).toEqual(['Juan Pérez', 'María López']);
        });

        it('retorna arreglo vacío cuando todos los participantes están vacíos', () => {
            const result = normalizeParticipants(['', '   ', '\t']);

            expect(result).toEqual([]);
        });
    });

    describe('buildFingerprint', () => {
        it('construye un sha1 usando date_iso, title y description', () => {
            const dateIso = '2026-01-15';
            const title = 'Audiencia inicial';
            const description = 'Se programó la audiencia inicial del caso.';

            const expected = crypto
                .createHash('sha1')
                .update(`${dateIso}|${title}|${description}`)
                .digest('hex');

            const result = buildFingerprint(dateIso, title, description);

            expect(result).toBe(expected);
        });

        it('usa string vacío cuando date_iso es null', () => {
            const title = 'Evento sin fecha';
            const description = 'Descripción del evento.';

            const expected = crypto
                .createHash('sha1')
                .update(`|${title}|${description}`)
                .digest('hex');

            const result = buildFingerprint(null, title, description);

            expect(result).toBe(expected);
        });
    });
});