import axios, { AxiosError } from 'axios';
import crypto from 'crypto';
import { axiosClientInstance } from '../../../../../../interceptors';
import { AppError } from '../../../../../../utils';
import {
    CASES_EXPLORE_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import {
    AuthUser,
    CASE_CATEGORY,
    CASE_STATUS,
    CASE_URGENCY,
} from '../../../../../../types';
import {
    createCase,
    createExternalClient,
    createFile,
    createFileFolder,
    createFolder,
    findExternalClientByServiceId,
} from '../data/take.repository';
import { takeService } from '../presentation/take.service';
import type { ExternalCaseData } from '../domain/take.types';

jest.mock('../../../../../../interceptors', () => ({
    axiosClientInstance: {
        patch: jest.fn(),
    },
}));

jest.mock('../data/take.repository', () => ({
    findExternalClientByServiceId: jest.fn(),
    createExternalClient: jest.fn(),
    createCase: jest.fn(),
    createFolder: jest.fn(),
    createFile: jest.fn(),
    createFileFolder: jest.fn(),
}));

const mockedPatch = jest.mocked(axiosClientInstance.patch);
const mockedFindExternalClientByServiceId = jest.mocked(findExternalClientByServiceId);
const mockedCreateExternalClient = jest.mocked(createExternalClient);
const mockedCreateCase = jest.mocked(createCase);
const mockedCreateFolder = jest.mocked(createFolder);
const mockedCreateFile = jest.mocked(createFile);
const mockedCreateFileFolder = jest.mocked(createFileFolder);

type ExternalClient = Awaited<ReturnType<typeof findExternalClientByServiceId>>;
type CreatedExternalClient = Awaited<ReturnType<typeof createExternalClient>>;
type CreatedCase = Awaited<ReturnType<typeof createCase>>;
type CreatedFolder = Awaited<ReturnType<typeof createFolder>>;
type CreatedFile = Awaited<ReturnType<typeof createFile>>;

const PUBLIC_CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';
const USER_ID = '550e8400-e29b-41d4-a716-446655440099';
const CLIENT_ID = '550e8400-e29b-41d4-a716-446655440020';
const CASE_CREATED_ID = '550e8400-e29b-41d4-a716-446655440030';
const FOLDER_ID = '550e8400-e29b-41d4-a716-446655440040';
const FILE_ID_ONE = '550e8400-e29b-41d4-a716-446655440101';
const FILE_ID_TWO = '550e8400-e29b-41d4-a716-446655440102';

function buildAuthUser(): AuthUser {
    return {
        id: USER_ID,
        email: 'lawyer@test.com',
    } as AuthUser;
}

function buildExternalCaseData(): ExternalCaseData {
    return {
        case: {
            id: PUBLIC_CASE_ID,
            title: 'Caso público',
            description: 'Descripción del caso público',
            is_public: 'true',
            created_at: '2026-01-01T00:00:00.000Z',
        },
        files: [
            {
                id: FILE_ID_ONE,
                name: 'demanda.pdf',
                key: 'external/demanda.pdf',
                created_at: '2026-01-01T00:00:00.000Z',
                mime_type: 'application/pdf',
                size: 1024,
            },
            {
                id: FILE_ID_TWO,
                name: 'evidencia.pdf',
                key: 'external/evidencia.pdf',
                created_at: '2026-01-01T00:00:00.000Z',
                mime_type: 'application/pdf',
                size: 2048,
            },
        ],
        client: {
            id: CLIENT_ID,
            first_name: 'Juan',
            last_name: 'Pérez',
            email: ' cliente@test.com ',
            phone: ' 999888777 ',
            dni: ' 12345678 ',
        },
    };
}

function buildExternalClient(): NonNullable<ExternalClient> {
    return {
        id: CLIENT_ID,
        full_name: 'Juan Pérez',
    } as NonNullable<ExternalClient>;
}

function buildCreatedExternalClient(): CreatedExternalClient {
    return {
        id: CLIENT_ID,
        full_name: 'Juan Pérez',
    } as CreatedExternalClient;
}

function buildCreatedCase(): CreatedCase {
    return {
        id: CASE_CREATED_ID,
        title: 'Caso público',
    } as CreatedCase;
}

function buildCreatedFolder(): CreatedFolder {
    return {
        id: FOLDER_ID,
        name: 'Caso público - reference-code - case-id',
    } as CreatedFolder;
}

function buildCreatedFile(id: string, name: string): CreatedFile {
    return {
        id,
        name,
    } as CreatedFile;
}
const REFERENCE_CODE = '550e8400-e29b-41d4-a716-446655440555';
describe('takeService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(crypto, 'randomUUID').mockReturnValue(REFERENCE_CODE);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('toma un caso público usando contacto existente, crea caso, carpeta, archivos y relaciones', async () => {
        const externalCaseData = buildExternalCaseData();
        const externalClient = buildExternalClient();
        const createdCase = buildCreatedCase();
        const createdFolder = buildCreatedFolder();

        mockedPatch.mockResolvedValue({ data: externalCaseData });
        mockedFindExternalClientByServiceId.mockResolvedValue(externalClient);
        mockedCreateCase.mockResolvedValue(createdCase);
        mockedCreateFolder.mockResolvedValue(createdFolder);
        mockedCreateFile
            .mockResolvedValueOnce(buildCreatedFile(FILE_ID_ONE, 'demanda.pdf'))
            .mockResolvedValueOnce(buildCreatedFile(FILE_ID_TWO, 'evidencia.pdf'));
        mockedCreateFileFolder.mockResolvedValue({} as Awaited<ReturnType<typeof createFileFolder>>);

        const result = await takeService(PUBLIC_CASE_ID, buildAuthUser(), WORKSPACE_ID);

        expect(mockedPatch).toHaveBeenCalledWith(`/cases/public/${PUBLIC_CASE_ID}/take`, {
            lawyer_id: USER_ID,
        });

        expect(mockedFindExternalClientByServiceId).toHaveBeenCalledWith(
            CLIENT_ID,
            WORKSPACE_ID,
        );
        expect(mockedCreateExternalClient).not.toHaveBeenCalled();

        expect(mockedCreateCase).toHaveBeenCalledWith({
            title: 'Caso público',
            description: 'Descripción del caso público',
            category: CASE_CATEGORY.CIVIL,
            urgency: CASE_URGENCY.MEDIUM,
            status: CASE_STATUS.IN_PROGRESS,
            reference_code: REFERENCE_CODE,
            user_id: USER_ID,
            workspace_id: WORKSPACE_ID,
            contact_id: CLIENT_ID,
        });

        expect(mockedCreateFolder).toHaveBeenCalledWith(
            WORKSPACE_ID,
            CASE_CREATED_ID,
            `Caso público - ${REFERENCE_CODE} - ${CASE_CREATED_ID}`
        );

        expect(mockedCreateFile).toHaveBeenNthCalledWith(1, {
            name: 'demanda.pdf',
            workspaceId: WORKSPACE_ID,
            key: 'external/demanda.pdf',
            caseId: CASE_CREATED_ID,
            mime_type: 'application/pdf',
            size: 1024,
        });

        expect(mockedCreateFile).toHaveBeenNthCalledWith(2, {
            name: 'evidencia.pdf',
            workspaceId: WORKSPACE_ID,
            key: 'external/evidencia.pdf',
            caseId: CASE_CREATED_ID,
            mime_type: 'application/pdf',
            size: 2048,
        });

        expect(mockedCreateFileFolder).toHaveBeenNthCalledWith(1, FILE_ID_ONE, FOLDER_ID);
        expect(mockedCreateFileFolder).toHaveBeenNthCalledWith(2, FILE_ID_TWO, FOLDER_ID);

        expect(result).toBe(CASE_CREATED_ID);
    });

    it('crea contacto externo cuando no existe en el workspace', async () => {
        const externalCaseData = buildExternalCaseData();
        const createdClient = buildCreatedExternalClient();

        mockedPatch.mockResolvedValue({ data: externalCaseData });
        mockedFindExternalClientByServiceId.mockResolvedValue(null);
        mockedCreateExternalClient.mockResolvedValue(createdClient);
        mockedCreateCase.mockResolvedValue(buildCreatedCase());
        mockedCreateFolder.mockResolvedValue(buildCreatedFolder());
        mockedCreateFile
            .mockResolvedValueOnce(buildCreatedFile(FILE_ID_ONE, 'demanda.pdf'))
            .mockResolvedValueOnce(buildCreatedFile(FILE_ID_TWO, 'evidencia.pdf'));
        mockedCreateFileFolder.mockResolvedValue({} as Awaited<ReturnType<typeof createFileFolder>>);

        await takeService(PUBLIC_CASE_ID, buildAuthUser(), WORKSPACE_ID);

        expect(mockedCreateExternalClient).toHaveBeenCalledWith({
            full_name: 'Juan Pérez',
            phone: '999888777',
            dni: '12345678',
            email: 'cliente@test.com',
            workspace_id: WORKSPACE_ID,
            client_service_id: CLIENT_ID,
        });

        expect(mockedCreateCase).toHaveBeenCalledWith(
            expect.objectContaining({
                contact_id: CLIENT_ID,
            }),
        );
    });

    it('normaliza phone, dni y email a null cuando vienen vacíos', async () => {
        const externalCaseData = buildExternalCaseData();
        externalCaseData.client.phone = '   ';
        externalCaseData.client.dni = '   ';
        externalCaseData.client.email = '   ';

        mockedPatch.mockResolvedValue({ data: externalCaseData });
        mockedFindExternalClientByServiceId.mockResolvedValue(null);
        mockedCreateExternalClient.mockResolvedValue(buildCreatedExternalClient());
        mockedCreateCase.mockResolvedValue(buildCreatedCase());
        mockedCreateFolder.mockResolvedValue(buildCreatedFolder());
        mockedCreateFile
            .mockResolvedValueOnce(buildCreatedFile(FILE_ID_ONE, 'demanda.pdf'))
            .mockResolvedValueOnce(buildCreatedFile(FILE_ID_TWO, 'evidencia.pdf'));
        mockedCreateFileFolder.mockResolvedValue({} as Awaited<ReturnType<typeof createFileFolder>>);

        await takeService(PUBLIC_CASE_ID, buildAuthUser(), WORKSPACE_ID);

        expect(mockedCreateExternalClient).toHaveBeenCalledWith({
            full_name: 'Juan Pérez',
            phone: null,
            dni: null,
            email: null,
            workspace_id: WORKSPACE_ID,
            client_service_id: CLIENT_ID,
        });
    });

    it('lanza AppError 404 cuando la API externa responde 404', async () => {
        const error = {
            response: {
                status: 404,
            },
        } as AxiosError;

        jest.spyOn(axios, 'isAxiosError').mockReturnValue(true);
        mockedPatch.mockRejectedValue(error);

        await expect(takeService(PUBLIC_CASE_ID, buildAuthUser(), WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_EXPLORE_MESSAGES.CASE_ID_INVALID_FORMAT_ERROR,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedFindExternalClientByServiceId).not.toHaveBeenCalled();
        expect(mockedCreateCase).not.toHaveBeenCalled();
    });

    it('lanza AppError 502 cuando la API externa falla con error Axios distinto de 404', async () => {
        const error = {
            response: {
                status: 500,
            },
        } as AxiosError;

        jest.spyOn(axios, 'isAxiosError').mockReturnValue(true);
        mockedPatch.mockRejectedValue(error);

        await expect(takeService(PUBLIC_CASE_ID, buildAuthUser(), WORKSPACE_ID)).rejects.toMatchObject({
            message: 'Error al obtener el caso del servicio público',
            statusCode: HttpStatusCodes.BAD_GATEWAY.code,
        } satisfies Partial<AppError>);
    });

    it('lanza AppError 500 cuando ocurre un error no Axios', async () => {
        jest.spyOn(axios, 'isAxiosError').mockReturnValue(false);
        mockedPatch.mockRejectedValue(new Error('unexpected error'));

        await expect(takeService(PUBLIC_CASE_ID, buildAuthUser(), WORKSPACE_ID)).rejects.toMatchObject({
            message: 'Error inesperado al obtener el caso',
            statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
        } satisfies Partial<AppError>);
    });
});