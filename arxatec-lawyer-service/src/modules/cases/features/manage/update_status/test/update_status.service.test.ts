import {
    CASES_MANAGE_MESSAGES,
    CASES_SHARED_MESSAGES,
    HttpStatusCodes,
} from '../../../../../../constants';
import { CASE_STATUS } from '../../../../../../types';
import type { FoundCase } from '../data/update_status.repository';
import { findCaseById, updateStatus } from '../data/update_status.repository';
import { updateStatusService } from '../presentation/update_status.service';
import type { UpdateStatusRequest } from '../domain/update_status.payload';

jest.mock('../../../../../../utils', () => {
    class MockAppError extends Error {
        statusCode: number;

        constructor(message: string, statusCode: number) {
            super(message);
            this.statusCode = statusCode;
        }
    }

    return {
        AppError: MockAppError,
    };
});

jest.mock('../data/update_status.repository', () => ({
    findCaseById: jest.fn(),
    updateStatus: jest.fn(),
}));

const mockedFindCaseById = findCaseById as unknown as jest.MockedFunction<
    (id: string, workspaceId: string) => Promise<FoundCase | null>
>;

const mockedUpdateStatus = updateStatus as unknown as jest.MockedFunction<
    (params: { caseId: string; newStatus: FoundCase['status'] }) => Promise<unknown>
>;

const CASE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const USER_ID = '550e8400-e29b-41d4-a716-446655440003';

function buildFoundCase(overrides: Partial<FoundCase> = {}): FoundCase {
    return {
        id: CASE_ID,
        status: CASE_STATUS.IN_PROGRESS,
        archived: false,
        created_by_user_id: USER_ID,
        ...overrides,
    };
}

describe('updateStatusService', () => {
    beforeEach(() => {
        jest.clearAllMocks();

        mockedUpdateStatus.mockResolvedValue({
            id: CASE_ID,
            status: CASE_STATUS.CLOSED,
        });
    });

    it('actualiza el status cuando el caso existe y el usuario es el creador', async () => {
        const payload: UpdateStatusRequest = {
            status: CASE_STATUS.CLOSED,
        };

        mockedFindCaseById.mockResolvedValue(buildFoundCase());

        await updateStatusService(CASE_ID, payload, USER_ID, WORKSPACE_ID);

        expect(mockedFindCaseById).toHaveBeenCalledTimes(1);
        expect(mockedFindCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);

        expect(mockedUpdateStatus).toHaveBeenCalledTimes(1);
        expect(mockedUpdateStatus).toHaveBeenCalledWith({
            caseId: CASE_ID,
            newStatus: CASE_STATUS.CLOSED,
        });
    });

    it('ignora note porque el service actual no la persiste ni la usa', async () => {
        const payload: UpdateStatusRequest = {
            status: CASE_STATUS.CLOSED,
            note: 'Cambio de estado validado.',
        };

        mockedFindCaseById.mockResolvedValue(buildFoundCase());

        await updateStatusService(CASE_ID, payload, USER_ID, WORKSPACE_ID);

        expect(mockedUpdateStatus).toHaveBeenCalledTimes(1);
        expect(mockedUpdateStatus).toHaveBeenCalledWith({
            caseId: CASE_ID,
            newStatus: CASE_STATUS.CLOSED,
        });
    });

    it('lanza AppError cuando el caso no existe', async () => {
        mockedFindCaseById.mockResolvedValue(null);

        await expect(
            updateStatusService(
                CASE_ID,
                {
                    status: CASE_STATUS.CLOSED,
                },
                USER_ID,
                WORKSPACE_ID,
            ),
        ).rejects.toMatchObject({
            message: CASES_SHARED_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedFindCaseById).toHaveBeenCalledTimes(1);
        expect(mockedFindCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedUpdateStatus).not.toHaveBeenCalled();
    });

    it('lanza AppError cuando el usuario no es el creador del caso', async () => {
        mockedFindCaseById.mockResolvedValue(
            buildFoundCase({
                created_by_user_id: '550e8400-e29b-41d4-a716-446655440099',
            }),
        );

        await expect(
            updateStatusService(
                CASE_ID,
                {
                    status: CASE_STATUS.CLOSED,
                },
                USER_ID,
                WORKSPACE_ID,
            ),
        ).rejects.toMatchObject({
            message: CASES_MANAGE_MESSAGES.NO_PERMISSIONS_TO_UPDATE,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        });

        expect(mockedFindCaseById).toHaveBeenCalledTimes(1);
        expect(mockedFindCaseById).toHaveBeenCalledWith(CASE_ID, WORKSPACE_ID);
        expect(mockedUpdateStatus).not.toHaveBeenCalled();
    });

    it('también bloquea cuando created_by_user_id viene null', async () => {
        mockedFindCaseById.mockResolvedValue(
            buildFoundCase({
                created_by_user_id: null,
            }),
        );

        await expect(
            updateStatusService(
                CASE_ID,
                {
                    status: CASE_STATUS.CLOSED,
                },
                USER_ID,
                WORKSPACE_ID,
            ),
        ).rejects.toMatchObject({
            message: CASES_MANAGE_MESSAGES.NO_PERMISSIONS_TO_UPDATE,
            statusCode: HttpStatusCodes.FORBIDDEN.code,
        });

        expect(mockedUpdateStatus).not.toHaveBeenCalled();
    });
});