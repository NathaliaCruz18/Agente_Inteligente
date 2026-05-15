import prisma from '../../../../../../config/prisma_client';
import {
    createCaseSummary,
    findCaseById,
    findCaseSummaryByCaseId,
    getCaseWithClient,
    getEventsByCase,
    getNotesByCase,
    getTasksByCase,
    getUserDetails,
} from '../data/create.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            findFirst: jest.fn(),
        },
        case_summary: {
            findFirst: jest.fn(),
        },
        tasks: {
            findMany: jest.fn(),
        },
        notes: {
            findMany: jest.fn(),
        },
        calendar_events: {
            findMany: jest.fn(),
        },
        users: {
            findFirst: jest.fn(),
        },
        $transaction: jest.fn(),
    },
}));

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const USER_ID = '550e8400-e29b-41d4-a716-446655440020';
const SUMMARY_ID = '550e8400-e29b-41d4-a716-446655440030';

type CaseFindResult = Awaited<ReturnType<typeof findCaseById>>;
type CaseSummaryFindResult = Awaited<ReturnType<typeof findCaseSummaryByCaseId>>;
type CreateCaseSummaryResult = Awaited<ReturnType<typeof createCaseSummary>>;
type GetTasksResult = Awaited<ReturnType<typeof getTasksByCase>>;
type GetNotesResult = Awaited<ReturnType<typeof getNotesByCase>>;
type GetEventsResult = Awaited<ReturnType<typeof getEventsByCase>>;
type GetCaseWithClientResult = Awaited<ReturnType<typeof getCaseWithClient>>;
type GetUserDetailsResult = Awaited<ReturnType<typeof getUserDetails>>;

type CasesFindFirstResult = CaseFindResult | GetCaseWithClientResult;
type CaseSummaryFindFirstResult = CaseSummaryFindResult;

type MockTransactionClient = {
    case_summary: {
        findFirst: jest.MockedFunction<(args: unknown) => Promise<{ version: number } | null>>;
        create: jest.MockedFunction<(args: unknown) => Promise<CreateCaseSummaryResult>>;
    };
};

type TransactionExecutor = (
    callback: (tx: MockTransactionClient) => Promise<CreateCaseSummaryResult>,
) => Promise<CreateCaseSummaryResult>;

const mockedCasesFindFirst = prisma.cases.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<CasesFindFirstResult>
>;

const mockedCaseSummaryFindFirst = prisma.case_summary.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<CaseSummaryFindFirstResult>
>;

const mockedTasksFindMany = prisma.tasks.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<GetTasksResult>
>;

const mockedNotesFindMany = prisma.notes.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<GetNotesResult>
>;

const mockedEventsFindMany = prisma.calendar_events.findMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<GetEventsResult>
>;

const mockedUsersFindFirst = prisma.users.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<GetUserDetailsResult>
>;

const mockedTransaction = prisma.$transaction as unknown as jest.MockedFunction<TransactionExecutor>;

describe('summary create repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('findCaseById busca caso por id y workspace_id con select mínimo', async () => {
        const foundCase: CaseFindResult = { id: CASE_ID };

        mockedCasesFindFirst.mockResolvedValue(foundCase);

        const result = await findCaseById(CASE_ID, WORKSPACE_ID);

        expect(mockedCasesFindFirst).toHaveBeenCalledWith({
            where: {
                id: CASE_ID,
                workspace_id: WORKSPACE_ID,
            },
            select: {
                id: true,
            },
        });

        expect(result).toEqual(foundCase);
    });

    it('findCaseSummaryByCaseId busca summary existente por case_id y workspace_id', async () => {
        const foundSummary: CaseSummaryFindResult = { id: SUMMARY_ID };

        mockedCaseSummaryFindFirst.mockResolvedValue(foundSummary);

        const result = await findCaseSummaryByCaseId(CASE_ID, WORKSPACE_ID);

        expect(mockedCaseSummaryFindFirst).toHaveBeenCalledWith({
            where: {
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
            },
            select: {
                id: true,
            },
        });

        expect(result).toEqual(foundSummary);
    });

    it('createCaseSummary crea versión 1 cuando no existe summary previo', async () => {
        const createdSummary: CreateCaseSummaryResult = {
            id: SUMMARY_ID,
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            summary: 'Resumen generado',
            version: 1,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        const tx: MockTransactionClient = {
            case_summary: {
                findFirst: jest.fn().mockResolvedValue(null),
                create: jest.fn().mockResolvedValue(createdSummary),
            },
        };

        mockedTransaction.mockImplementation(async (callback) => callback(tx));

        const result = await createCaseSummary({
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            summary: 'Resumen generado',
        });

        expect(tx.case_summary.findFirst).toHaveBeenCalledWith({
            where: {
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
            },
            orderBy: {
                version: 'desc',
            },
            select: {
                version: true,
            },
        });

        expect(tx.case_summary.create).toHaveBeenCalledWith({
            data: {
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
                summary: 'Resumen generado',
                version: 1,
            },
            select: {
                id: true,
                case_id: true,
                workspace_id: true,
                summary: true,
                version: true,
                created_at: true,
                updated_at: true,
            },
        });

        expect(result).toEqual(createdSummary);
    });

    it('createCaseSummary incrementa la última versión existente', async () => {
        const createdSummary: CreateCaseSummaryResult = {
            id: SUMMARY_ID,
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            summary: 'Nuevo resumen',
            version: 4,
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            updated_at: new Date('2026-01-01T00:00:00.000Z'),
        };

        const tx: MockTransactionClient = {
            case_summary: {
                findFirst: jest.fn().mockResolvedValue({ version: 3 }),
                create: jest.fn().mockResolvedValue(createdSummary),
            },
        };

        mockedTransaction.mockImplementation(async (callback) => callback(tx));

        const result = await createCaseSummary({
            case_id: CASE_ID,
            workspace_id: WORKSPACE_ID,
            summary: 'Nuevo resumen',
        });

        expect(tx.case_summary.findFirst).toHaveBeenCalledWith({
            where: {
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
            },
            orderBy: {
                version: 'desc',
            },
            select: {
                version: true,
            },
        });

        expect(tx.case_summary.create).toHaveBeenCalledWith({
            data: {
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
                summary: 'Nuevo resumen',
                version: 4,
            },
            select: {
                id: true,
                case_id: true,
                workspace_id: true,
                summary: true,
                version: true,
                created_at: true,
                updated_at: true,
            },
        });

        expect(result).toEqual(createdSummary);
    });

    it('getTasksByCase consulta tareas del caso con select mínimo', async () => {
        const tasks: GetTasksResult = [
            {
                title: 'Revisar demanda',
                description: 'Leer expediente',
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

    it('getNotesByCase consulta notas del caso con select mínimo', async () => {
        const notes: GetNotesResult = [
            {
                title: 'Nota inicial',
                content: 'Contenido de la nota',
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

    it('getEventsByCase consulta eventos por case_id y workspace_id', async () => {
        const events: GetEventsResult = [
            {
                title: 'Audiencia',
                description: 'Primera audiencia',
                start_date: new Date('2026-01-01T10:00:00.000Z'),
                end_date: new Date('2026-01-01T11:00:00.000Z'),
                location: 'Sala 1',
            },
        ];

        mockedEventsFindMany.mockResolvedValue(events);

        const result = await getEventsByCase(CASE_ID, WORKSPACE_ID);

        expect(mockedEventsFindMany).toHaveBeenCalledWith({
            where: {
                case_id: CASE_ID,
                workspace_id: WORKSPACE_ID,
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

    it('getCaseWithClient consulta el caso incluyendo contact', async () => {
        const caseWithClient = {
            id: CASE_ID,
            title: 'Caso civil',
            description: 'Descripción',
            urgency: 'MEDIUM',
            category: 'CIVIL',
            status: 'IN_PROGRESS',
            reference_code: 'REF-001',
            created_at: new Date('2026-01-01T00:00:00.000Z'),
            contact: {
                full_name: 'Cliente Test',
                dni: '12345678',
                email: 'client@test.com',
                phone: '999999999',
            },
        } as unknown as GetCaseWithClientResult;

        mockedCasesFindFirst.mockResolvedValue(caseWithClient);

        const result = await getCaseWithClient(CASE_ID, WORKSPACE_ID);

        expect(mockedCasesFindFirst).toHaveBeenCalledWith({
            where: {
                id: CASE_ID,
                workspace_id: WORKSPACE_ID,
            },
            include: {
                contact: true,
            },
        });

        expect(result).toEqual(caseWithClient);
    });

    it('getUserDetails consulta usuario incluyendo user_details', async () => {
        const userDetails = {
            id: USER_ID,
            first_name: 'Juan',
            last_name: 'Pérez',
            email: 'lawyer@test.com',
            phone: '999999999',
            user_details: {
                gender: 'MALE',
                specialty: 'Civil',
                experience: 5,
                biography: 'Abogado civilista',
                linkedin: 'https://linkedin.test/lawyer',
                address: 'Lima',
            },
        } as unknown as GetUserDetailsResult;

        mockedUsersFindFirst.mockResolvedValue(userDetails);

        const result = await getUserDetails(USER_ID);

        expect(mockedUsersFindFirst).toHaveBeenCalledWith({
            where: {
                id: USER_ID,
            },
            include: {
                user_details: true,
            },
        });

        expect(result).toEqual(userDetails);
    });
});