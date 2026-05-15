import prisma from '../../../../../../config/prisma_client';
import { MODULES_FILES } from '../../../../../../types';
import { toPrismaModuleFile } from '../../../../../../infrastructure';
import {
    createCase,
    createExternalClient,
    createFile,
    createFileFolder,
    createFolder,
    findExternalClientByServiceId,
} from '../data/take.repository';
import { CASE_CATEGORY, CASE_STATUS, CASE_URGENCY } from '../../../../../../types';

jest.mock('../../../../../../config/prisma_client', () => ({
    __esModule: true,
    default: {
        contacts: {
            findFirst: jest.fn(),
            create: jest.fn(),
        },
        cases: {
            create: jest.fn(),
        },
        folders: {
            create: jest.fn(),
        },
        files: {
            create: jest.fn(),
        },
        file_folders: {
            create: jest.fn(),
        },
    },
}));

jest.mock('../../../../../../infrastructure', () => ({
    toPrismaModuleFile: jest.fn(),
}));

const mockedContactsFindFirst = prisma.contacts.findFirst as unknown as jest.MockedFunction<
    (args: unknown) => Promise<unknown>
>;

const mockedContactsCreate = prisma.contacts.create as unknown as jest.MockedFunction<
    (args: unknown) => Promise<unknown>
>;

const mockedCasesCreate = prisma.cases.create as unknown as jest.MockedFunction<
    (args: unknown) => Promise<unknown>
>;

const mockedFoldersCreate = prisma.folders.create as unknown as jest.MockedFunction<
    (args: unknown) => Promise<unknown>
>;

const mockedFilesCreate = prisma.files.create as unknown as jest.MockedFunction<
    (args: unknown) => Promise<unknown>
>;

const mockedFileFoldersCreate = prisma.file_folders.create as unknown as jest.MockedFunction<
    (args: unknown) => Promise<unknown>
>;

const mockedToPrismaModuleFile = jest.mocked(toPrismaModuleFile);

const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const USER_ID = '550e8400-e29b-41d4-a716-446655440099';
const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CONTACT_ID = '550e8400-e29b-41d4-a716-446655440020';
const FOLDER_ID = '550e8400-e29b-41d4-a716-446655440030';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440040';

describe('take.repository', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('findExternalClientByServiceId busca contacto activo por id y workspace', async () => {
        const contact = {
            id: CONTACT_ID,
            full_name: 'Juan Pérez',
        };

        mockedContactsFindFirst.mockResolvedValue(contact);

        const result = await findExternalClientByServiceId(CONTACT_ID, WORKSPACE_ID);

        expect(mockedContactsFindFirst).toHaveBeenCalledWith({
            where: {
                id: CONTACT_ID,
                workspace_id: WORKSPACE_ID,
                archived: false,
            },
        });
        expect(result).toBe(contact);
    });

    it('createExternalClient crea contacto externo con valores nullable normalizados', async () => {
        const contact = {
            id: CONTACT_ID,
            full_name: 'Juan Pérez',
        };

        mockedContactsCreate.mockResolvedValue(contact);

        const result = await createExternalClient({
            full_name: 'Juan Pérez',
            phone: null,
            dni: null,
            email: null,
            workspace_id: WORKSPACE_ID,
            client_service_id: CONTACT_ID,
        });

        expect(mockedContactsCreate).toHaveBeenCalledWith({
            data: {
                id: CONTACT_ID,
                full_name: 'Juan Pérez',
                phone: null,
                dni: null,
                email: null,
                workspace: { connect: { id: WORKSPACE_ID } },
            },
        });
        expect(result).toBe(contact);
    });

    it('createCase crea caso conectado a workspace, usuario y contacto', async () => {
        const createdCase = {
            id: CASE_ID,
            title: 'Caso externo',
        };

        mockedCasesCreate.mockResolvedValue(createdCase);

        const result = await createCase({
            title: 'Caso externo',
            description: 'Descripción del caso externo',
            category: CASE_CATEGORY.CIVIL,
            urgency: CASE_URGENCY.MEDIUM,
            status: CASE_STATUS.IN_PROGRESS,
            reference_code: 'reference-code',
            user_id: USER_ID,
            workspace_id: WORKSPACE_ID,
            contact_id: CONTACT_ID,
        });

        expect(mockedCasesCreate).toHaveBeenCalledWith({
            data: {
                title: 'Caso externo',
                description: 'Descripción del caso externo',
                category: CASE_CATEGORY.CIVIL,
                urgency: CASE_URGENCY.MEDIUM,
                status: CASE_STATUS.IN_PROGRESS,
                reference_code: 'reference-code',
                contact: { connect: { id: CONTACT_ID } },
                workspace: { connect: { id: WORKSPACE_ID } },
                created_by: { connect: { user_id: USER_ID } },
            },
        });
        expect(result).toBe(createdCase);
    });

    it('createCase omite conexión de contacto cuando no recibe contact_id', async () => {
        const createdCase = {
            id: CASE_ID,
            title: 'Caso externo',
        };

        mockedCasesCreate.mockResolvedValue(createdCase);

        await createCase({
            title: 'Caso externo',
            description: 'Descripción del caso externo',
            category: CASE_CATEGORY.CIVIL,
            urgency: CASE_URGENCY.MEDIUM,
            status: CASE_STATUS.IN_PROGRESS,
            reference_code: 'reference-code',
            user_id: USER_ID,
            workspace_id: WORKSPACE_ID,
        });

        expect(mockedCasesCreate).toHaveBeenCalledWith({
            data: {
                title: 'Caso externo',
                description: 'Descripción del caso externo',
                category: CASE_CATEGORY.CIVIL,
                urgency: CASE_URGENCY.MEDIUM,
                status: CASE_STATUS.IN_PROGRESS,
                reference_code: 'reference-code',
                contact: undefined,
                workspace: { connect: { id: WORKSPACE_ID } },
                created_by: { connect: { user_id: USER_ID } },
            },
        });
    });

    it('createFolder crea carpeta del caso en módulo CASES', async () => {
        const folder = {
            id: FOLDER_ID,
            name: 'Caso externo',
        };

        mockedFoldersCreate.mockResolvedValue(folder);

        const result = await createFolder(WORKSPACE_ID, CASE_ID, 'Caso externo');

        expect(mockedFoldersCreate).toHaveBeenCalledWith({
            data: {
                name: 'Caso externo',
                workspace: { connect: { id: WORKSPACE_ID } },
                module: MODULES_FILES.CASES,
                cases: { connect: { id: CASE_ID } },
            },
        });
        expect(result).toBe(folder);
    });

    it('createFile crea archivo conectado al caso y módulo Prisma correcto', async () => {
        const file = {
            id: FILE_ID,
            name: 'demanda.pdf',
        };

        mockedToPrismaModuleFile.mockReturnValue('cases');
        mockedFilesCreate.mockResolvedValue(file);

        const result = await createFile({
            name: 'demanda.pdf',
            workspaceId: WORKSPACE_ID,
            key: 'cases/demanda.pdf',
            caseId: CASE_ID,
            mime_type: 'application/pdf',
            size: 1024,
        });

        expect(mockedToPrismaModuleFile).toHaveBeenCalledWith(MODULES_FILES.CASES);
        expect(mockedFilesCreate).toHaveBeenCalledWith({
            data: {
                name: 'demanda.pdf',
                workspace: { connect: { id: WORKSPACE_ID } },
                key: 'cases/demanda.pdf',
                mime_type: 'application/pdf',
                size: 1024,
                module: 'cases',
                cases: { connect: { id: CASE_ID } },
            },
        });
        expect(result).toBe(file);
    });

    it('createFileFolder crea relación archivo-carpeta', async () => {
        const relation = {
            file_id: FILE_ID,
            folder_id: FOLDER_ID,
        };

        mockedFileFoldersCreate.mockResolvedValue(relation);

        const result = await createFileFolder(FILE_ID, FOLDER_ID);

        expect(mockedFileFoldersCreate).toHaveBeenCalledWith({
            data: {
                file_id: FILE_ID,
                folder_id: FOLDER_ID,
            },
        });
        expect(result).toBe(relation);
    });
});