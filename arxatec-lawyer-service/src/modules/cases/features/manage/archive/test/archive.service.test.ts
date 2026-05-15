import {
    CASES_MANAGE_MESSAGES,
    CASES_SHARED_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import { CASE_STATUS } from '../../../../../../types';

import { archiveService } from '../presentation/archive.service';
import { archiveCase, findCase } from '../data/archive.repository';

jest.mock('../data/archive.repository', () => ({
    findCase: jest.fn(),
    archiveCase: jest.fn(),
}));

const mockedFindCase = jest.mocked(findCase);
const mockedArchiveCase = jest.mocked(archiveCase);

type CaseRow = NonNullable<Awaited<ReturnType<typeof findCase>>>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';

function buildCaseRow(overrides: Partial<CaseRow> = {}): CaseRow {
    return {
        id: CASE_ID,
        status: CASE_STATUS.IN_PROGRESS,
        archived: false,
        created_by_user_id: USER_ID,
        ...overrides,
    };
}

describe('archiveService', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedArchiveCase.mockResolvedValue();
    });

    it('archiva un caso cuando existe, no está archivado y pertenece al usuario', async () => {
        mockedFindCase.mockResolvedValue(buildCaseRow());

        await expect(archiveService(CASE_ID, USER_ID, WORKSPACE_ID)).resolves.toBeUndefined();

        expect(mockedFindCase).toHaveBeenCalledTimes(1);
        expect(mockedFindCase).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedArchiveCase).toHaveBeenCalledTimes(1);
        expect(mockedArchiveCase).toHaveBeenCalledWith(CASE_ID);
    });

    it('lanza AppError cuando el caso no existe', async () => {
        mockedFindCase.mockResolvedValue(null);

        await expect(archiveService(CASE_ID, USER_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_SHARED_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindCase).toHaveBeenCalledTimes(1);
        expect(mockedFindCase).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedArchiveCase).not.toHaveBeenCalled();
    });

    it('lanza AppError cuando el caso ya está archivado', async () => {
        mockedFindCase.mockResolvedValue(
            buildCaseRow({
                archived: true,
            }),
        );

        await expect(archiveService(CASE_ID, USER_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_SHARED_MESSAGES.CASE_ALREADY_ARCHIVED,
            statusCode: HttpStatusCodes.CONFLICT.code,
        });

        expect(mockedFindCase).toHaveBeenCalledTimes(1);
        expect(mockedFindCase).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedArchiveCase).not.toHaveBeenCalled();
    });

    it('lanza AppError cuando el usuario no es creador del caso', async () => {
        mockedFindCase.mockResolvedValue(
            buildCaseRow({
                created_by_user_id: '550e8400-e29b-41d4-a716-446655440099',
            }),
        );

        await expect(archiveService(CASE_ID, USER_ID, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASES_MANAGE_MESSAGES.NO_PERMISSIONS_TO_UPDATE,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        });

        expect(mockedFindCase).toHaveBeenCalledTimes(1);
        expect(mockedFindCase).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedArchiveCase).not.toHaveBeenCalled();
    });

    it('propaga errores inesperados del repository al archivar', async () => {
        const repositoryError = new Error('database unavailable');

        mockedFindCase.mockResolvedValue(buildCaseRow());
        mockedArchiveCase.mockRejectedValue(repositoryError);

        await expect(archiveService(CASE_ID, USER_ID, WORKSPACE_ID)).rejects.toThrow(
            'database unavailable',
        );

        expect(mockedFindCase).toHaveBeenCalledTimes(1);
        expect(mockedFindCase).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedArchiveCase).toHaveBeenCalledTimes(1);
        expect(mockedArchiveCase).toHaveBeenCalledWith(CASE_ID);
    });
});