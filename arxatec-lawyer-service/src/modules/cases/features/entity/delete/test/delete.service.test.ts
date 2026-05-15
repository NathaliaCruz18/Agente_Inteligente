import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { DeletePayload } from '../domain/delete.payload';
import {
    deleteCaseEntityById,
    validateCaseBelongsToWorkspace,
} from '../data/delete.repository';
import { deleteService } from '../presentation/delete.service';

jest.mock('../data/delete.repository', () => ({
    deleteCaseEntityById: jest.fn(),
    validateCaseBelongsToWorkspace: jest.fn(),
}));

const mockedValidateCaseBelongsToWorkspace = jest.mocked(validateCaseBelongsToWorkspace);
const mockedDeleteCaseEntityById = jest.mocked(deleteCaseEntityById);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const ENTITY_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440010';

function createPayload(): DeletePayload {
    return {
        case_id: CASE_ID,
        entity_id: ENTITY_ID,
    };
}

describe('deleteService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('elimina la entidad cuando el caso existe y la entidad pertenece al caso', async () => {
        const payload = createPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedDeleteCaseEntityById.mockResolvedValue(1);

        await deleteService(payload, WORKSPACE_ID);

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedDeleteCaseEntityById).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCaseEntityById).toHaveBeenCalledWith(
            ENTITY_ID,
            CASE_ID,
            WORKSPACE_ID,
        );
    });

    it('lanza AppError 404 cuando el caso no pertenece al workspace', async () => {
        const payload = createPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(false);

        await expect(deleteService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedDeleteCaseEntityById).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando la entidad no existe o no pertenece al caso', async () => {
        const payload = createPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedDeleteCaseEntityById.mockResolvedValue(0);

        await expect(deleteService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_ENTITY_MESSAGES.CASE_ENTITY_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        } satisfies Partial<AppError>);

        expect(mockedDeleteCaseEntityById).toHaveBeenCalledTimes(1);
        expect(mockedDeleteCaseEntityById).toHaveBeenCalledWith(
            ENTITY_ID,
            CASE_ID,
            WORKSPACE_ID,
        );
    });
});