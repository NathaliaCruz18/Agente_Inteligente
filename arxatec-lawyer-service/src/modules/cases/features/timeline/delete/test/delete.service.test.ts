import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
    deleteCaseTimeline,
    validateCaseBelongsToWorkspace,
} from '../data/delete.repository';
import type { DeletePayload } from '../domain/delete.payload';
import { deleteService } from '../presentation/delete.service';

jest.mock('../data/delete.repository', () => ({
    deleteCaseTimeline: jest.fn(),
    validateCaseBelongsToWorkspace: jest.fn(),
}));

const mockedDeleteCaseTimeline = jest.mocked(deleteCaseTimeline);
const mockedValidateCaseBelongsToWorkspace = jest.mocked(
    validateCaseBelongsToWorkspace,
);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CASE_TIMELINE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';

function buildPayload(): DeletePayload {
    return {
        case_id: CASE_ID,
        case_timeline_id: CASE_TIMELINE_ID,
    };
}

describe('deleteService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('elimina el timeline cuando el caso pertenece al workspace y el timeline existe', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedDeleteCaseTimeline.mockResolvedValue(1);

        await deleteService(payload, WORKSPACE_ID);

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedDeleteCaseTimeline).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCaseTimeline).toHaveBeenCalledWith(
            CASE_TIMELINE_ID,
            CASE_ID,
            WORKSPACE_ID,
        );
    });

    it('lanza AppError 404 cuando el caso no pertenece al workspace', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(false);

        const promise = deleteService(payload, WORKSPACE_ID);

        await expect(promise).rejects.toBeInstanceOf(AppError);
        await expect(promise).rejects.toMatchObject({
            message: CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
        );
        expect(mockedDeleteCaseTimeline).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando no se elimina ningún timeline', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedDeleteCaseTimeline.mockResolvedValue(0);

        const promise = deleteService(payload, WORKSPACE_ID);

        await expect(promise).rejects.toBeInstanceOf(AppError);
        await expect(promise).rejects.toMatchObject({
            message: CASE_TIMELINE_MESSAGES.TIMELINE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCaseTimeline).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCaseTimeline).toHaveBeenCalledWith(
            CASE_TIMELINE_ID,
            CASE_ID,
            WORKSPACE_ID,
        );
    });

    it('propaga el error cuando deleteCaseTimeline falla', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedDeleteCaseTimeline.mockRejectedValue(new Error('database failed'));

        await expect(deleteService(payload, WORKSPACE_ID)).rejects.toThrow(
            'database failed',
        );

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCaseTimeline).toHaveBeenCalledTimes(1);
    });
});