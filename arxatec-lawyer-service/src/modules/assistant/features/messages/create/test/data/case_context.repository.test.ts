import prisma from '../../../../../../../config/prisma_client';
import {
    getEventsByCase,
    getNotesByCase,
    getTasksByCase,
    getClientByCase,
    getUserDetails,
    getCaseDetails,
} from '../../data/case_context.repository';

jest.mock('../../../../../../../config/prisma_client', () => ({
    calendar_events: {
        findMany: jest.fn(),
    },
    notes: {
        findMany: jest.fn(),
    },
    tasks: {
        findMany: jest.fn(),
    },
    cases: {
        findFirst: jest.fn(),
    },
    users: {
        findMany: jest.fn(),
    },
}));

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const USER_ID = '550e8400-e29b-41d4-a716-446655440001';

type EventRow = {
    title: string;
    description: string | null;
    start_date: Date;
    end_date: Date;
    location: string | null;
};

type NoteRow = {
    title: string | null;
    content: string;
};

type TaskRow = {
    title: string | null;
    description: string | null;
};

type CaseWithContactRow = {
    contact: {
        full_name: string | null;
        email: string | null;
        phone: string | null;
        dni: string | null;
    } | null;
};

type UserWithDetailsRow = {
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    user_details: {
        gender: string | null;
        specialty: string | null;
        experience: number | null;
        biography: string | null;
        linkedin: string | null;
        address: string | null;
    } | null;
};

type CaseDetailRow = {
    title: string;
    description: string;
    urgency: string;
    category: string;
    status: string;
    reference_code: string;
    created_at: Date;
};

const mockedEventsFindMany = prisma.calendar_events.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<EventRow[]>
>;

const mockedNotesFindMany = prisma.notes.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<NoteRow[]>
>;

const mockedTasksFindMany = prisma.tasks.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<TaskRow[]>
>;

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<CaseWithContactRow | CaseDetailRow | null>
>;

const mockedUsersFindMany = prisma.users.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<UserWithDetailsRow[]>
>;

describe('case_context.repository', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('getEventsByCase busca eventos por case_id con campos mínimos', async () => {
        const events: EventRow[] = [
            {
                title: 'Audiencia',
                description: null,
                start_date: new Date('2026-01-01T10:00:00.000Z'),
                end_date: new Date('2026-01-01T11:00:00.000Z'),
                location: null,
            },
        ];

        mockedEventsFindMany.mockResolvedValue(events);

        const result = await getEventsByCase(CASE_ID);

        expect(mockedEventsFindMany).toHaveBeenCalledWith({
            where: {
                case_id: CASE_ID,
            },
            select: {
                title: true,
                description: true,
                start_date: true,
                end_date: true,
                location: true,
            },
        });

        expect(result).toEqual(events);
    });

    it('getNotesByCase busca notas por case_id con campos mínimos', async () => {
        const notes: NoteRow[] = [
            {
                title: null,
                content: 'Nota del caso',
            },
        ];

        mockedNotesFindMany.mockResolvedValue(notes);

        const result = await getNotesByCase(CASE_ID);

        expect(mockedNotesFindMany).toHaveBeenCalledWith({
            where: {
                case_id: CASE_ID,
            },
            select: {
                title: true,
                content: true,
            },
        });

        expect(result).toEqual(notes);
    });

    it('getTasksByCase busca tareas por case_id con campos mínimos', async () => {
        const tasks: TaskRow[] = [
            {
                title: 'Revisar demanda',
                description: 'Preparar observaciones',
            },
        ];

        mockedTasksFindMany.mockResolvedValue(tasks);

        const result = await getTasksByCase(CASE_ID);

        expect(mockedTasksFindMany).toHaveBeenCalledWith({
            where: {
                case_id: CASE_ID,
            },
            select: {
                title: true,
                description: true,
            },
        });

        expect(result).toEqual(tasks);
    });

    it('getClientByCase busca caso con contacto usando select mínimo', async () => {
        const caseWithContact: CaseWithContactRow = {
            contact: {
                full_name: 'Juan Pérez',
                email: 'juan@test.com',
                phone: '999999999',
                dni: '12345678',
            },
        };

        mockedCasesFindFirst.mockResolvedValue(caseWithContact);

        const result = await getClientByCase(CASE_ID);

        expect(mockedCasesFindFirst).toHaveBeenCalledWith({
            where: {
                id: CASE_ID,
            },
            select: {
                contact: {
                    select: {
                        full_name: true,
                        email: true,
                        phone: true,
                        dni: true,
                    },
                },
            },
        });

        expect(result).toEqual(caseWithContact);
    });

    it('getUserDetails busca usuario con user_details usando select mínimo', async () => {
        const users: UserWithDetailsRow[] = [
            {
                first_name: 'Ada',
                last_name: 'Lovelace',
                email: 'ada@test.com',
                phone: '999999999',
                user_details: {
                    gender: 'female',
                    specialty: 'labor',
                    experience: 5,
                    biography: 'Bio',
                    linkedin: null,
                    address: null,
                },
            },
        ];

        mockedUsersFindMany.mockResolvedValue(users);

        const result = await getUserDetails(USER_ID);

        expect(mockedUsersFindMany).toHaveBeenCalledWith({
            where: {
                id: USER_ID,
            },
            select: {
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                user_details: {
                    select: {
                        gender: true,
                        specialty: true,
                        experience: true,
                        biography: true,
                        linkedin: true,
                        address: true,
                    },
                },
            },
        });

        expect(result).toEqual(users);
    });

    it('getCaseDetails busca detalles del caso por id con campos mínimos', async () => {
        const caseRow: CaseDetailRow = {
            title: 'Caso laboral',
            description: 'Descripción del caso',
            urgency: 'high',
            category: 'labor',
            status: 'open',
            reference_code: 'CASE-001',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        mockedCasesFindFirst.mockResolvedValue(caseRow);

        const result = await getCaseDetails(CASE_ID);

        expect(mockedCasesFindFirst).toHaveBeenCalledWith({
            where: {
                id: CASE_ID,
            },
            select: {
                title: true,
                description: true,
                urgency: true,
                category: true,
                status: true,
                reference_code: true,
                created_at: true,
            },
        });

        expect(result).toEqual(caseRow);
    });
});