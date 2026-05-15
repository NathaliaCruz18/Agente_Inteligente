import { isAxiosError } from 'axios';

import {
    CASES_MANAGE_MESSAGES,
    CASES_SHARED_MESSAGES,
    DOCUMENTS_FOLDERS_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import { logger } from '../../../../../../config';
import { deleteFile as deleteFileFromS3 } from '../../../../../../infrastructure/aws';
import { axiosAssistantInstance } from '../../../../../../interceptors';

import { deleteService } from '../presentation/delete.service';
import {
    deleteCaseRecordsAndDocumentTree,
    findCase,
    findFileAssetsForCaseDeletion,
    findFilesForCaseDeletion,
} from '../data/delete.repository';

jest.mock('../data/delete.repository', () => ({
    findCase: jest.fn(),
    findFilesForCaseDeletion: jest.fn(),
    findFileAssetsForCaseDeletion: jest.fn(),
    deleteCaseRecordsAndDocumentTree: jest.fn(),
}));

jest.mock('../../../../../../utils', () => {
    class MockAppError extends Error {
        public readonly statusCode: number;

        constructor(message: string, statusCode: number) {
            super(message);
            this.name = 'AppError';
            this.statusCode = statusCode;
        }
    }

    return {
        AppError: MockAppError,
    };
});

jest.mock('../../../../../../infrastructure/aws', () => ({
    deleteFile: jest.fn(),
}));

jest.mock('../../../../../../interceptors', () => ({
    axiosAssistantInstance: {
        delete: jest.fn(),
    },
}));

jest.mock('../../../../../../config', () => ({
    logger: {
        error: jest.fn(),
        warn: jest.fn(),
    },
}));

jest.mock('axios', () => ({
    isAxiosError: jest.fn(),
}));

const mockedFindCase = jest.mocked(findCase);
const mockedFindFilesForCaseDeletion = jest.mocked(findFilesForCaseDeletion);
const mockedFindFileAssetsForCaseDeletion = jest.mocked(findFileAssetsForCaseDeletion);
const mockedDeleteCaseRecordsAndDocumentTree = jest.mocked(deleteCaseRecordsAndDocumentTree);
const mockedDeleteFileFromS3 = jest.mocked(deleteFileFromS3);
const mockedAxiosDelete = jest.mocked(axiosAssistantInstance.delete);
const mockedIsAxiosError = jest.mocked(isAxiosError);
const mockedLoggerError = jest.mocked(logger.error);
const mockedLoggerWarn = jest.mocked(logger.warn);

type CaseRow = NonNullable<Awaited<ReturnType<typeof findCase>>>;
type CaseDeletionFile = Awaited<ReturnType<typeof findFilesForCaseDeletion>>[number];
type CaseDeletionFileAsset = Awaited<ReturnType<typeof findFileAssetsForCaseDeletion>>[number];

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';
const OTHER_USER_ID = '550e8400-e29b-41d4-a716-446655440099';

function buildCaseRow(overrides: Partial<CaseRow> = {}): CaseRow {
    return {
        id: CASE_ID,
        status: 'in_progress',
        created_by_user_id: USER_ID,
        ...overrides,
    };
}

describe('deleteService', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedFindCase.mockResolvedValue(buildCaseRow());
        mockedFindFilesForCaseDeletion.mockResolvedValue([]);
        mockedFindFileAssetsForCaseDeletion.mockResolvedValue([]);
        mockedDeleteCaseRecordsAndDocumentTree.mockResolvedValue();
        mockedDeleteFileFromS3.mockResolvedValue({
            $metadata: {},
        });
        mockedAxiosDelete.mockResolvedValue({
            data: {},
            status: 200,
            statusText: 'OK',
            headers: {},
            config: {
                headers: {},
            },
        });
        mockedIsAxiosError.mockReturnValue(false);
    });

    it('elimina archivos principales, assets, registros DB, descuenta storage y limpia assistant index', async () => {
        const files: CaseDeletionFile[] = [
            {
                id: '550e8400-e29b-41d4-a716-446655440011',
                key: 'cases/main-file.pdf',
                size: 100,
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440012',
                key: '',
                size: null,
            },
        ];

        const assets: CaseDeletionFileAsset[] = [
            {
                id: '550e8400-e29b-41d4-a716-446655440021',
                file_id: files[0].id,
                key: 'cases/assets/page-1.png',
                size: 25,
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440022',
                file_id: files[0].id,
                key: '',
                size: 10,
            },
        ];

        mockedFindFilesForCaseDeletion.mockResolvedValue(files);
        mockedFindFileAssetsForCaseDeletion.mockResolvedValue(assets);

        await deleteService(CASE_ID, USER_ID, WORKSPACE_ID);

        expect(mockedFindCase).toHaveBeenCalledTimes(1);
        expect(mockedFindCase).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedFindFilesForCaseDeletion).toHaveBeenCalledTimes(1);
        expect(mockedFindFilesForCaseDeletion).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedFindFileAssetsForCaseDeletion).toHaveBeenCalledTimes(1);
        expect(mockedFindFileAssetsForCaseDeletion).toHaveBeenCalledWith(
            [files[0].id, files[1].id],
            WORKSPACE_ID,
        );

        expect(mockedDeleteFileFromS3).toHaveBeenCalledTimes(2);
        expect(mockedDeleteFileFromS3).toHaveBeenNthCalledWith(1, 'cases/main-file.pdf');
        expect(mockedDeleteFileFromS3).toHaveBeenNthCalledWith(2, 'cases/assets/page-1.png');

        expect(mockedDeleteCaseRecordsAndDocumentTree).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCaseRecordsAndDocumentTree).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
            [files[0].id, files[1].id],
            BigInt(135),
        );

        expect(mockedAxiosDelete).toHaveBeenCalledTimes(2);
        expect(mockedAxiosDelete).toHaveBeenNthCalledWith(1, '/files', {
            data: {
                file_id: files[0].id,
                workspace_id: WORKSPACE_ID,
            },
        });
        expect(mockedAxiosDelete).toHaveBeenNthCalledWith(2, '/files', {
            data: {
                file_id: files[1].id,
                workspace_id: WORKSPACE_ID,
            },
        });

        expect(mockedLoggerError).not.toHaveBeenCalled();
        expect(mockedLoggerWarn).not.toHaveBeenCalled();
    });

    it('lanza AppError cuando el caso no existe', async () => {
        mockedFindCase.mockResolvedValue(null);

        await expect(deleteService(CASE_ID, USER_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_SHARED_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindCase).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedFindFilesForCaseDeletion).not.toHaveBeenCalled();
        expect(mockedFindFileAssetsForCaseDeletion).not.toHaveBeenCalled();
        expect(mockedDeleteFileFromS3).not.toHaveBeenCalled();
        expect(mockedDeleteCaseRecordsAndDocumentTree).not.toHaveBeenCalled();
        expect(mockedAxiosDelete).not.toHaveBeenCalled();
    });

    it('lanza AppError cuando el usuario no es creador del caso', async () => {
        mockedFindCase.mockResolvedValue(
            buildCaseRow({
                created_by_user_id: OTHER_USER_ID,
            }),
        );

        await expect(deleteService(CASE_ID, USER_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_MANAGE_MESSAGES.NO_PERMISSIONS_TO_DELETE_CASE,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        });

        expect(mockedFindFilesForCaseDeletion).not.toHaveBeenCalled();
        expect(mockedFindFileAssetsForCaseDeletion).not.toHaveBeenCalled();
        expect(mockedDeleteFileFromS3).not.toHaveBeenCalled();
        expect(mockedDeleteCaseRecordsAndDocumentTree).not.toHaveBeenCalled();
        expect(mockedAxiosDelete).not.toHaveBeenCalled();
    });

    it('lanza AppError y no borra DB cuando falla la eliminación de archivo principal en S3', async () => {
        const s3Error = new Error('s3 failed');

        mockedFindFilesForCaseDeletion.mockResolvedValue([
            {
                id: '550e8400-e29b-41d4-a716-446655440011',
                key: 'cases/main-file.pdf',
                size: 100,
            },
        ]);
        mockedDeleteFileFromS3.mockRejectedValue(s3Error);

        await expect(deleteService(CASE_ID, USER_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: DOCUMENTS_FOLDERS_MESSAGES.FILE_FAILED_TO_DELETE_ERROR,
            statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
        });

        expect(mockedLoggerError).toHaveBeenCalledTimes(1);
        expect(mockedLoggerError).toHaveBeenCalledWith(
            {
                error: s3Error,
                key: 'cases/main-file.pdf',
            },
            'Error deleting case S3 object',
        );

        expect(mockedDeleteCaseRecordsAndDocumentTree).not.toHaveBeenCalled();
        expect(mockedAxiosDelete).not.toHaveBeenCalled();
    });

    it('lanza AppError y no borra DB cuando falla la eliminación de asset en S3', async () => {
        const s3Error = new Error('asset s3 failed');

        const files: CaseDeletionFile[] = [
            {
                id: '550e8400-e29b-41d4-a716-446655440011',
                key: 'cases/main-file.pdf',
                size: 100,
            },
        ];

        const assets: CaseDeletionFileAsset[] = [
            {
                id: '550e8400-e29b-41d4-a716-446655440021',
                file_id: files[0].id,
                key: 'cases/assets/page-1.png',
                size: 25,
            },
        ];

        mockedFindFilesForCaseDeletion.mockResolvedValue(files);
        mockedFindFileAssetsForCaseDeletion.mockResolvedValue(assets);
        mockedDeleteFileFromS3
            .mockResolvedValueOnce({
                $metadata: {},
            })
            .mockRejectedValueOnce(s3Error);

        await expect(deleteService(CASE_ID, USER_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: DOCUMENTS_FOLDERS_MESSAGES.FILE_FAILED_TO_DELETE_ERROR,
            statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR.code,
        });

        expect(mockedDeleteFileFromS3).toHaveBeenCalledTimes(2);
        expect(mockedDeleteFileFromS3).toHaveBeenNthCalledWith(1, 'cases/main-file.pdf');
        expect(mockedDeleteFileFromS3).toHaveBeenNthCalledWith(2, 'cases/assets/page-1.png');

        expect(mockedLoggerError).toHaveBeenCalledWith(
            {
                error: s3Error,
                key: 'cases/assets/page-1.png',
            },
            'Error deleting case S3 object',
        );

        expect(mockedDeleteCaseRecordsAndDocumentTree).not.toHaveBeenCalled();
        expect(mockedAxiosDelete).not.toHaveBeenCalled();
    });

    it('no llama S3 cuando las keys están vacías, pero sí borra DB y limpia assistant index', async () => {
        const files: CaseDeletionFile[] = [
            {
                id: '550e8400-e29b-41d4-a716-446655440011',
                key: '',
                size: 50,
            },
        ];

        const assets: CaseDeletionFileAsset[] = [
            {
                id: '550e8400-e29b-41d4-a716-446655440021',
                file_id: files[0].id,
                key: '',
                size: 20,
            },
        ];

        mockedFindFilesForCaseDeletion.mockResolvedValue(files);
        mockedFindFileAssetsForCaseDeletion.mockResolvedValue(assets);

        await deleteService(CASE_ID, USER_ID, WORKSPACE_ID);

        expect(mockedDeleteFileFromS3).not.toHaveBeenCalled();

        expect(mockedDeleteCaseRecordsAndDocumentTree).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
            [files[0].id],
            BigInt(70),
        );

        expect(mockedAxiosDelete).toHaveBeenCalledTimes(1);
        expect(mockedAxiosDelete).toHaveBeenCalledWith('/files', {
            data: {
                file_id: files[0].id,
                workspace_id: WORKSPACE_ID,
            },
        });
    });

    it('calcula storageToRelease ignorando tamaños null, cero o negativos', async () => {
        const files: CaseDeletionFile[] = [
            {
                id: '550e8400-e29b-41d4-a716-446655440011',
                key: '',
                size: null,
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440012',
                key: '',
                size: 0,
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440013',
                key: '',
                size: -30,
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440014',
                key: '',
                size: 80,
            },
        ];

        const assets: CaseDeletionFileAsset[] = [
            {
                id: '550e8400-e29b-41d4-a716-446655440021',
                file_id: files[3].id,
                key: '',
                size: null,
            },
            {
                id: '550e8400-e29b-41d4-a716-446655440022',
                file_id: files[3].id,
                key: '',
                size: 15,
            },
        ];

        mockedFindFilesForCaseDeletion.mockResolvedValue(files);
        mockedFindFileAssetsForCaseDeletion.mockResolvedValue(assets);

        await deleteService(CASE_ID, USER_ID, WORKSPACE_ID);

        expect(mockedDeleteCaseRecordsAndDocumentTree).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
            files.map((file) => file.id),
            BigInt(95),
        );
    });

    it('ignora error 404 del assistant index después de borrar DB', async () => {
        const axios404Error = {
            response: {
                status: 404,
            },
        };

        mockedFindFilesForCaseDeletion.mockResolvedValue([
            {
                id: '550e8400-e29b-41d4-a716-446655440011',
                key: 'cases/main-file.pdf',
                size: 100,
            },
        ]);
        mockedAxiosDelete.mockRejectedValue(axios404Error);
        mockedIsAxiosError.mockReturnValue(true);

        await expect(deleteService(CASE_ID, USER_ID, WORKSPACE_ID)).resolves.toBeUndefined();

        expect(mockedDeleteCaseRecordsAndDocumentTree).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
            ['550e8400-e29b-41d4-a716-446655440011'],
            BigInt(100),
        );

        expect(mockedLoggerWarn).not.toHaveBeenCalled();
    });

    it('solo registra warning cuando falla assistant index con error distinto de 404', async () => {
        const assistantError = new Error('assistant unavailable');

        mockedFindFilesForCaseDeletion.mockResolvedValue([
            {
                id: '550e8400-e29b-41d4-a716-446655440011',
                key: 'cases/main-file.pdf',
                size: 100,
            },
        ]);
        mockedAxiosDelete.mockRejectedValue(assistantError);
        mockedIsAxiosError.mockReturnValue(false);

        await expect(deleteService(CASE_ID, USER_ID, WORKSPACE_ID)).resolves.toBeUndefined();

        expect(mockedDeleteCaseRecordsAndDocumentTree).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
            ['550e8400-e29b-41d4-a716-446655440011'],
            BigInt(100),
        );

        expect(mockedLoggerWarn).toHaveBeenCalledTimes(1);
        expect(mockedLoggerWarn).toHaveBeenCalledWith(
            {
                error: assistantError,
                file_id: '550e8400-e29b-41d4-a716-446655440011',
            },
            'Error deleting case file from assistant index',
        );
    });

    it('no falla cuando no hay archivos vinculados al caso', async () => {
        mockedFindFilesForCaseDeletion.mockResolvedValue([]);
        mockedFindFileAssetsForCaseDeletion.mockResolvedValue([]);

        await expect(deleteService(CASE_ID, USER_ID, WORKSPACE_ID)).resolves.toBeUndefined();

        expect(mockedFindFileAssetsForCaseDeletion).toHaveBeenCalledWith([], WORKSPACE_ID);
        expect(mockedDeleteFileFromS3).not.toHaveBeenCalled();

        expect(mockedDeleteCaseRecordsAndDocumentTree).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
            [],
            BigInt(0),
        );

        expect(mockedAxiosDelete).not.toHaveBeenCalled();
    });
});