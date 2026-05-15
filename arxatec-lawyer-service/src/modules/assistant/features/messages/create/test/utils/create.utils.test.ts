import { buildAssistantQueryPayload } from '../../utils';
import {
    CASE_CATEGORY_LABEL,
    CASE_STATUS_LABEL,
    CASE_URGENCY_LABEL,
} from '../../../../../../../types/case';
import { USER_GENDER_LABEL } from '../../../../../../../types/user';

const CONVERSATION_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440002';

describe('buildAssistantQueryPayload', () => {
    it('construye payload mínimo sin contexto de caso', () => {
        const result = buildAssistantQueryPayload({
            data: {
                content: 'Analiza este caso',
                conversation_id: CONVERSATION_ID,
            },
            workspaceId: WORKSPACE_ID,
            user: {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@example.com',
                phone: '999999999',
                user_details: {
                    gender: 'female',
                    specialty: 'Derecho civil',
                    experience: 8,
                    biography: 'Abogada especialista',
                    linkedin: 'https://linkedin.com/in/ada',
                    address: 'Lima',
                },
            },
        });

        expect(result).toEqual({
            question: 'Analiza este caso',
            conversation_id: CONVERSATION_ID,
            workspace_id: WORKSPACE_ID,
            lawyer: {
                full_name: 'Ada Lovelace',
                email: 'ada@example.com',
                phone: '999999999',
                gender: USER_GENDER_LABEL.female,
                speciality: 'Derecho civil',
                experience: 8,
                biography: 'Abogada especialista',
                linkedin: 'https://linkedin.com/in/ada',
                address: 'Lima',
            },
        });
    });

    it('usa valores seguros cuando el usuario viene incompleto', () => {
        const result = buildAssistantQueryPayload({
            data: {
                content: 'Pregunta sin usuario completo',
                conversation_id: CONVERSATION_ID,
            },
            workspaceId: WORKSPACE_ID,
            user: {
                first_name: null,
                last_name: null,
                email: null,
                phone: null,
                user_details: null,
            },
        });

        expect(result).toEqual({
            question: 'Pregunta sin usuario completo',
            conversation_id: CONVERSATION_ID,
            workspace_id: WORKSPACE_ID,
            lawyer: {
                full_name: '',
                email: '',
                phone: '',
                gender: null,
                speciality: null,
                experience: null,
                biography: null,
                linkedin: null,
                address: null,
            },
        });
    });

    it('construye payload completo con cliente, notas, tareas, eventos y detalle del caso', () => {
        const caseCreatedAt = new Date('2026-01-01T10:00:00.000Z');
        const eventStart = new Date('2026-01-02T10:00:00.000Z');
        const eventEnd = new Date('2026-01-02T11:00:00.000Z');

        const result = buildAssistantQueryPayload({
            data: {
                content: 'Resume el caso',
                conversation_id: CONVERSATION_ID,
            },
            workspaceId: WORKSPACE_ID,
            user: {
                first_name: 'Grace',
                last_name: 'Hopper',
                email: 'grace@example.com',
                phone: '988888888',
                user_details: {
                    gender: 'female',
                    specialty: 'Derecho laboral',
                    experience: 12,
                    biography: null,
                    linkedin: null,
                    address: null,
                },
            },
            caseData: {
                caseId: CASE_ID,
                clientByCase: {
                    contact: {
                        full_name: '  Juan Pérez  ',
                        email: 'juan@example.com',
                        phone: '977777777',
                        dni: '12345678',
                    },
                },
                tasks: [
                    {
                        title: 'Revisar demanda',
                        description: null,
                    },
                ],
                notes: [
                    {
                        title: null,
                        content: 'Cliente entregó documentos.',
                    },
                ],
                events: [
                    {
                        title: 'Audiencia',
                        description: null,
                        start_date: eventStart,
                        end_date: eventEnd,
                        location: null,
                    },
                ],
                caseDetail: {
                    title: 'Caso laboral',
                    description: 'Despido arbitrario',
                    urgency: 'high',
                    category: 'labor',
                    status: 'open',
                    reference_code: 'CASE-001',
                    created_at: caseCreatedAt,
                },
            },
        });

        expect(result).toEqual({
            question: 'Resume el caso',
            conversation_id: CONVERSATION_ID,
            workspace_id: WORKSPACE_ID,
            case_id: CASE_ID,
            lawyer: {
                full_name: 'Grace Hopper',
                email: 'grace@example.com',
                phone: '988888888',
                gender: USER_GENDER_LABEL.female,
                speciality: 'Derecho laboral',
                experience: 12,
                biography: null,
                linkedin: null,
                address: null,
            },
            client: {
                full_name: 'Juan Pérez',
                email: 'juan@example.com',
                phone: '977777777',
                dni: '12345678',
            },
            notes: [
                {
                    title: null,
                    content: 'Cliente entregó documentos.',
                },
            ],
            tasks: [
                {
                    title: 'Revisar demanda',
                    description: null,
                },
            ],
            events: [
                {
                    title: 'Audiencia',
                    description: null,
                    start_date: eventStart,
                    end_date: eventEnd,
                    location: null,
                },
            ],
            case_detail: {
                title: 'Caso laboral',
                description: 'Despido arbitrario',
                urgency: CASE_URGENCY_LABEL.high,
                category: CASE_CATEGORY_LABEL.labor,
                status: CASE_STATUS_LABEL.open,
                reference_code: 'CASE-001',
                created_at: caseCreatedAt,
            },
        });
    });

    it('omite client y case_detail cuando no existen datos suficientes del caso', () => {
        const result = buildAssistantQueryPayload({
            data: {
                content: 'Analiza',
                conversation_id: CONVERSATION_ID,
            },
            workspaceId: WORKSPACE_ID,
            user: null,
            caseData: {
                caseId: CASE_ID,
                clientByCase: {
                    contact: null,
                },
                tasks: [],
                notes: [],
                events: [],
                caseDetail: null,
            },
        });

        expect(result).toEqual({
            question: 'Analiza',
            conversation_id: CONVERSATION_ID,
            workspace_id: WORKSPACE_ID,
            case_id: CASE_ID,
            lawyer: {
                full_name: '',
                email: '',
                phone: '',
                gender: null,
                speciality: null,
                experience: null,
                biography: null,
                linkedin: null,
                address: null,
            },
            notes: [],
            tasks: [],
            events: [],
        });
    });

    it('mantiene valores desconocidos de enums cuando no existen en los diccionarios', () => {
        const caseCreatedAt = new Date('2026-01-01T10:00:00.000Z');

        const result = buildAssistantQueryPayload({
            data: {
                content: 'Analiza enum desconocido',
                conversation_id: CONVERSATION_ID,
            },
            workspaceId: WORKSPACE_ID,
            user: {
                user_details: {
                    gender: 'unknown_gender',
                },
            },
            caseData: {
                caseId: CASE_ID,
                clientByCase: null,
                tasks: [],
                notes: [],
                events: [],
                caseDetail: {
                    title: 'Caso',
                    description: 'Descripción',
                    urgency: 'unknown_urgency',
                    category: 'unknown_category',
                    status: 'unknown_status',
                    reference_code: 'CASE-002',
                    created_at: caseCreatedAt,
                },
            },
        });

        expect(result.lawyer.gender).toBe('unknown_gender');
        expect(result.case_detail).toEqual({
            title: 'Caso',
            description: 'Descripción',
            urgency: 'unknown_urgency',
            category: 'unknown_category',
            status: 'unknown_status',
            reference_code: 'CASE-002',
            created_at: caseCreatedAt,
        });
    });
});