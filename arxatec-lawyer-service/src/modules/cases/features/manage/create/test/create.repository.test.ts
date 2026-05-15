import prisma from '../../../../../../config/prisma_client';
import {
    CASE_CATEGORY,
    CASE_STATUS,
    CASE_URGENCY,
    MODULES_FILES,
} from '../../../../../../types';
import {
    createCase,
    createFolder,
    findContactByIdForLawyer,
    getWorkspaceCaseCapacity,
    linkFilesToCase,
    linkFilesToFolder,
} from '../data/create.repository';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        cases: {
            create: jest.fn(),
        },
        folders: {
            create: jest.fn(),
        },
        contacts: {
            findFirst: jest.fn(),
        },
        workspaces: {
            findUnique: jest.fn(),
        },
        files: {
            updateMany: jest.fn(),
        },
        file_folders: {
            createMany: jest.fn(),
        },
    },
}));

const mockedCasesCreate = prisma.cases.create as unknown as jest.MockedFunction<
    (args: unknown) => Promise<Awaited<ReturnType<typeof createCase>>>
>;

const mockedFoldersCreate = prisma.folders.create as unknown as jest.MockedFunction<
    (args: unknown) => Promise<Awaited<ReturnType<typeof createFolder>>>
>;

const mockedContactsFindFirst = prisma.contacts.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<Awaited<ReturnType<typeof findContactByIdForLawyer>>>
>;

const mockedWorkspacesFindUnique = prisma.workspaces.findUnique as unknown as jest.MockedFunction<
    (args: unknown) => Promise<Awaited<ReturnType<typeof getWorkspaceCaseCapacity>>>
>;

const mockedFilesUpdateMany = prisma.files.updateMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<Awaited<ReturnType<typeof linkFilesToCase>>>
>;

const mockedFileFoldersCreateMany = prisma.file_folders.createMany as unknown as jest.MockedFunction<
    (args: unknown) => Promise<Awaited<ReturnType<typeof linkFilesToFolder>>>
>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440001';
const USER_ID = '550e8400-e29b-41d4-a716-446655440002';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440003';
const FOLDER_ID = '550e8400-e29b-41d4-a716-446655440004';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440005';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440006';

describe('create.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('createCase crea un caso con contacto y reference_code', async () => {
        const createdCase = {
            id: CASE_ID,
            title: 'Caso laboral válido',
        } as unknown as Awaited<ReturnType<typeof createCase>>;

        mockedCasesCreate.mockResolvedValue(createdCase);

        const result = await createCase({
            title: 'Caso laboral válido',
            description: 'Descripción suficientemente larga para crear un caso válido.',
            category: CASE_CATEGORY.LABOR,
            urgency: CASE_URGENCY.HIGH,
            status: CASE_STATUS.IN_PROGRESS,
            reference_code: 'CASE-001',
            contact: CONTACT_ID,
            user_id: USER_ID,
            workspace_id: WORKSPACE_ID,
        });

        expect(mockedCasesCreate).toHaveBeenCalledWith({
            data: {
                title: 'Caso laboral válido',
                description: 'Descripción suficientemente larga para crear un caso válido.',
                category: CASE_CATEGORY.LABOR,
                urgency: CASE_URGENCY.HIGH,
                status: CASE_STATUS.IN_PROGRESS,
                reference_code: 'CASE-001',
                contact: { connect: { id: CONTACT_ID } },
                workspace: { connect: { id: WORKSPACE_ID } },
                created_by: { connect: { user_id: USER_ID } },
            },
        });
        expect(result).toEqual(createdCase);
    });

    it('createCase crea un caso sin contacto', async () => {
        const createdCase = {
            id: CASE_ID,
            title: 'Caso laboral válido',
        } as unknown as Awaited<ReturnType<typeof createCase>>;

        mockedCasesCreate.mockResolvedValue(createdCase);

        const result = await createCase({
            title: 'Caso laboral válido',
            description: 'Descripción suficientemente larga para crear un caso válido.',
            category: CASE_CATEGORY.LABOR,
            urgency: CASE_URGENCY.MEDIUM,
            status: CASE_STATUS.IN_PROGRESS,
            reference_code: 'CASE-001',
            user_id: USER_ID,
            workspace_id: WORKSPACE_ID,
        });

        expect(mockedCasesCreate).toHaveBeenCalledWith({
            data: {
                title: 'Caso laboral válido',
                description: 'Descripción suficientemente larga para crear un caso válido.',
                category: CASE_CATEGORY.LABOR,
                urgency: CASE_URGENCY.MEDIUM,
                status: CASE_STATUS.IN_PROGRESS,
                reference_code: 'CASE-001',
                contact: undefined,
                workspace: { connect: { id: WORKSPACE_ID } },
                created_by: { connect: { user_id: USER_ID } },
            },
        });
        expect(result).toEqual(createdCase);
    });

    it('createFolder crea carpeta vinculada al caso', async () => {
        const folder = {
            id: FOLDER_ID,
            name: 'Caso laboral válido - CASE-001 - case-id',
        } as unknown as Awaited<ReturnType<typeof createFolder>>;

        mockedFoldersCreate.mockResolvedValue(folder);

        const result = await createFolder(
            WORKSPACE_ID,
            CASE_ID,
            'Caso laboral válido - CASE-001 - case-id',
        );

        expect(mockedFoldersCreate).toHaveBeenCalledWith({
            data: {
                name: 'Caso laboral válido - CASE-001 - case-id',
                workspace: { connect: { id: WORKSPACE_ID } },
                module: MODULES_FILES.CASES,
                cases: { connect: { id: CASE_ID } },
            },
        });
        expect(result).toEqual(folder);
    });

    it('findContactByIdForLawyer busca contacto activo dentro del workspace', async () => {
        const contact = {
            id: CONTACT_ID,
        } as unknown as Awaited<ReturnType<typeof findContactByIdForLawyer>>;

        mockedContactsFindFirst.mockResolvedValue(contact);

        const result = await findContactByIdForLawyer(CONTACT_ID, WORKSPACE_ID);

        expect(mockedContactsFindFirst).toHaveBeenCalledWith({
            where: {
                id: CONTACT_ID,
                archived: false,
                workspace: { id: WORKSPACE_ID },
            },
        });
        expect(result).toEqual(contact);
    });

    it('getWorkspaceCaseCapacity consulta plan y cantidad de casos no archivados', async () => {
        const capacity = {
            subscription: {
                plan: {
                    cases_limit: 10,
                },
            },
            _count: {
                cases: 2,
            },
        } as Awaited<ReturnType<typeof getWorkspaceCaseCapacity>>;

        mockedWorkspacesFindUnique.mockResolvedValue(capacity);

        const result = await getWorkspaceCaseCapacity(WORKSPACE_ID);

        expect(mockedWorkspacesFindUnique).toHaveBeenCalledWith({
            where: { id: WORKSPACE_ID },
            select: {
                subscription: {
                    select: {
                        plan: {
                            select: {
                                cases_limit: true,
                            },
                        },
                    },
                },
                _count: {
                    select: {
                        cases: {
                            where: {
                                archived: false,
                            },
                        },
                    },
                },
            },
        });
        expect(result).toEqual(capacity);
    });

    it('linkFilesToCase vincula archivos al caso dentro del workspace', async () => {
        const updateResult = {
            count: 2,
        } as Awaited<ReturnType<typeof linkFilesToCase>>;

        mockedFilesUpdateMany.mockResolvedValue(updateResult);

        const result = await linkFilesToCase(CASE_ID, [FILE_ID_ONE, FILE_ID_TWO], WORKSPACE_ID);

        expect(mockedFilesUpdateMany).toHaveBeenCalledWith({
            where: {
                id: { in: [FILE_ID_ONE, FILE_ID_TWO] },
                workspace_id: WORKSPACE_ID,
            },
            data: {
                cases_id: CASE_ID,
            },
        });
        expect(result).toEqual(updateResult);
    });

    it('linkFilesToFolder crea relaciones archivo-carpeta evitando duplicados', async () => {
        const createManyResult = {
            count: 2,
        } as Awaited<ReturnType<typeof linkFilesToFolder>>;

        mockedFileFoldersCreateMany.mockResolvedValue(createManyResult);

        const result = await linkFilesToFolder(FOLDER_ID, [FILE_ID_ONE, FILE_ID_TWO]);

        expect(mockedFileFoldersCreateMany).toHaveBeenCalledWith({
            data: [
                {
                    file_id: FILE_ID_ONE,
                    folder_id: FOLDER_ID,
                },
                {
                    file_id: FILE_ID_TWO,
                    folder_id: FOLDER_ID,
                },
            ],
            skipDuplicates: true,
        });
        expect(result).toEqual(createManyResult);
    });
});