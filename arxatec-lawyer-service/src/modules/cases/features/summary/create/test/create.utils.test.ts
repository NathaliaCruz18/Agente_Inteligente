import {
    CASE_CATEGORY_LABEL,
    CASE_STATUS_LABEL,
    CASE_URGENCY_LABEL,
} from '../../../../../../types/case';
import { USER_GENDER_LABEL } from '../../../../../../types';
import { formatDate } from '../../../../../../utils';
import {
    getCaseWithClient,
    getEventsByCase,
    getNotesByCase,
    getTasksByCase,
    getUserDetails,
} from '../data/create.repository';
import { buildSummaryPayload } from '../utils';

jest.mock('../data/create.repository', () => ({
    getCaseWithClient: jest.fn(),
    getEventsByCase: jest.fn(),
    getNotesByCase: jest.fn(),
    getTasksByCase: jest.fn(),
    getUserDetails: jest.fn(),
}));

jest.mock('../../../../../../utils', () => ({
    formatDate: jest.fn(),
}));

const mockedGetUserDetails = jest.mocked(getUserDetails);
const mockedGetCaseWithClient = jest.mocked(getCaseWithClient);
const mockedGetTasksByCase = jest.mocked(getTasksByCase);
const mockedGetNotesByCase = jest.mocked(getNotesByCase);
const mockedGetEventsByCase = jest.mocked(getEventsByCase);
const mockedFormatDate = jest.mocked(formatDate);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const USER_ID = '550e8400-e29b-41d4-a716-446655440020';

const USER_GENDER_KEY = Object.keys(USER_GENDER_LABEL)[0] as keyof typeof USER_GENDER_LABEL;
const CASE_URGENCY_KEY = Object.keys(CASE_URGENCY_LABEL)[0] as keyof typeof CASE_URGENCY_LABEL;
const CASE_CATEGORY_KEY = Object.keys(CASE_CATEGORY_LABEL)[0] as keyof typeof CASE_CATEGORY_LABEL;
const CASE_STATUS_KEY = Object.keys(CASE_STATUS_LABEL)[0] as keyof typeof CASE_STATUS_LABEL;

type UserDetailsResult = Awaited<ReturnType<typeof getUserDetails>>;
type CaseWithClientResult = Awaited<ReturnType<typeof getCaseWithClient>>;
type TasksResult = Awaited<ReturnType<typeof getTasksByCase>>;
type NotesResult = Awaited<ReturnType<typeof getNotesByCase>>;
type EventsResult = Awaited<ReturnType<typeof getEventsByCase>>;

describe('buildSummaryPayload', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedFormatDate.mockImplementation((date) => {
            if (!date) return null;
            return `formatted-${date.toISOString()}`;
        });
    });

    it('construye el payload completo para el assistant', async () => {
        const createdAt = new Date('2026-01-01T00:00:00.000Z');
        const startDate = new Date('2026-01-02T10:00:00.000Z');
        const endDate = new Date('2026-01-02T11:00:00.000Z');

        const user = {
            first_name: 'Juan',
            last_name: 'Pérez',
            email: 'lawyer@test.com',
            phone: '999999999',
            user_details: {
                gender: USER_GENDER_KEY,
                specialty: 'Civil',
                experience: 5,
                biography: 'Abogado civilista',
                linkedin: 'https://linkedin.test/lawyer',
                address: 'Lima',
            },
        } as unknown as UserDetailsResult;

        const caseDetail = {
            title: 'Caso civil',
            description: 'Descripción del caso',
            urgency: CASE_URGENCY_KEY,
            category: CASE_CATEGORY_KEY,
            status: CASE_STATUS_KEY,
            reference_code: 'REF-001',
            created_at: createdAt,
            contact: {
                full_name: 'Cliente Test',
                dni: '12345678',
                email: 'client@test.com',
                phone: '988888888',
            },
        } as unknown as CaseWithClientResult;

        const tasks: TasksResult = [
            {
                title: 'Revisar demanda',
                description: 'Leer expediente',
            },
        ];

        const notes: NotesResult = [
            {
                title: 'Nota inicial',
                content: 'Contenido relevante',
            },
        ];

        const events: EventsResult = [
            {
                title: 'Audiencia',
                description: 'Primera audiencia',
                start_date: startDate,
                end_date: endDate,
                location: 'Sala 1',
            },
        ];

        mockedGetUserDetails.mockResolvedValue(user);
        mockedGetCaseWithClient.mockResolvedValue(caseDetail);
        mockedGetTasksByCase.mockResolvedValue(tasks);
        mockedGetNotesByCase.mockResolvedValue(notes);
        mockedGetEventsByCase.mockResolvedValue(events);

        const result = await buildSummaryPayload(CASE_ID, WORKSPACE_ID, USER_ID);

        expect(mockedGetUserDetails).toHaveBeenCalledWith(USER_ID);
        expect(mockedGetCaseWithClient).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedGetTasksByCase).toHaveBeenCalledWith(CASE_ID);
        expect(mockedGetNotesByCase).toHaveBeenCalledWith(CASE_ID);
        expect(mockedGetEventsByCase).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(result.workspace_id).toBe(WORKSPACE_ID);
        expect(result.case_id).toBe(CASE_ID);

        expect(result.lawyer).toEqual({
            full_name: 'Juan Pérez',
            email: 'lawyer@test.com',
            phone: '999999999',
            gender: USER_GENDER_LABEL[USER_GENDER_KEY],
            speciality: 'Civil',
            experience: 5,
            biography: 'Abogado civilista',
            linkedin: 'https://linkedin.test/lawyer',
            address: 'Lima',
        });

        expect(result.client).toEqual({
            full_name: 'Cliente Test',
            dni: '12345678',
            email: 'client@test.com',
            phone: '988888888',
        });

        expect(result.case_detail).toEqual({
            title: 'Caso civil',
            description: 'Descripción del caso',
            urgency: CASE_URGENCY_LABEL[CASE_URGENCY_KEY],
            category: CASE_CATEGORY_LABEL[CASE_CATEGORY_KEY],
            status: CASE_STATUS_LABEL[CASE_STATUS_KEY],
            reference_code: 'REF-001',
            created_at: `formatted-${createdAt.toISOString()}`,
        });

        expect(result.tasks).toEqual([
            {
                title: 'Revisar demanda',
                description: 'Leer expediente',
            },
        ]);

        expect(result.notes).toEqual([
            {
                title: 'Nota inicial',
                content: 'Contenido relevante',
            },
        ]);

        expect(result.events).toEqual([
            {
                title: 'Audiencia',
                description: 'Primera audiencia',
                start_date: `formatted-${startDate.toISOString()}`,
                end_date: `formatted-${endDate.toISOString()}`,
                location: 'Sala 1',
            },
        ]);
    });

    it('omite lawyer y case_detail cuando no existen datos relacionados', async () => {
        mockedGetUserDetails.mockResolvedValue(null);
        mockedGetCaseWithClient.mockResolvedValue(null);
        mockedGetTasksByCase.mockResolvedValue([]);
        mockedGetNotesByCase.mockResolvedValue([]);
        mockedGetEventsByCase.mockResolvedValue([]);

        const result = await buildSummaryPayload(CASE_ID, WORKSPACE_ID, USER_ID);

        expect(result).toEqual({
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            tasks: [],
            notes: [],
            events: [],
        });
    });

    it('usa strings vacíos y nulls seguros en datos incompletos', async () => {
        const user = {
            first_name: '',
            last_name: '',
            email: null,
            phone: null,
            user_details: null,
        } as unknown as UserDetailsResult;

        const caseDetail = {
            title: 'Caso sin contacto',
            description: null,
            urgency: 'UNKNOWN_URGENCY',
            category: 'UNKNOWN_CATEGORY',
            status: 'UNKNOWN_STATUS',
            reference_code: null,
            created_at: null,
            contact: null,
        } as unknown as CaseWithClientResult;

        mockedGetUserDetails.mockResolvedValue(user);
        mockedGetCaseWithClient.mockResolvedValue(caseDetail);
        mockedGetTasksByCase.mockResolvedValue([
            {
                title: null,
                description: null,
            },
        ] as unknown as TasksResult);
        mockedGetNotesByCase.mockResolvedValue([]);
        mockedGetEventsByCase.mockResolvedValue([]);

        const result = await buildSummaryPayload(CASE_ID, WORKSPACE_ID, USER_ID);

        expect(result.lawyer).toEqual({
            full_name: '',
            email: null,
            phone: null,
            gender: null,
            speciality: null,
            experience: null,
            biography: null,
            linkedin: null,
            address: null,
        });

        expect(result.case_detail).toEqual({
            title: 'Caso sin contacto',
            description: null,
            urgency: 'UNKNOWN_URGENCY',
            category: 'UNKNOWN_CATEGORY',
            status: 'UNKNOWN_STATUS',
            reference_code: null,
            created_at: null,
        });

        expect(result.client).toEqual({
            full_name: '',
            dni: null,
            email: null,
            phone: null,
        });

        expect(result.tasks).toEqual([
            {
                title: '',
                description: null,
            },
        ]);
    });
});