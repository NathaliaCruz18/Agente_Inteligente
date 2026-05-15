import { mapCustomFieldsForCreateMany } from '../data/shared.repository';

const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440000';

describe('mapCustomFieldsForCreateMany', () => {
    it('normaliza custom fields para createMany', () => {
        const result = mapCustomFieldsForCreateMany(CONTACT_ID, [
            {
                type: 'text',
                title: ' Empresa ',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
            },
            {
                type: 'checkbox',
                title: 'Acepta términos',
            },
            {
                type: 'number',
                title: 'Monto',
                description: undefined,
                value: null,
            },
        ]);

        expect(result).toEqual([
            {
                contact_id: CONTACT_ID,
                type: 'text',
                title: 'Empresa',
                description: 'Empresa donde trabaja',
                value: 'Arxatec',
            },
            {
                contact_id: CONTACT_ID,
                type: 'checkbox',
                title: 'Acepta términos',
                description: null,
                value: null,
            },
            {
                contact_id: CONTACT_ID,
                type: 'number',
                title: 'Monto',
                description: null,
                value: null,
            },
        ]);
    });
});