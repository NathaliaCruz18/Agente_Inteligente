import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CaseTimeline } from '../../../../../../types';
import { AppError } from '../../../../../../utils';
import {
    findCaseTimelineById,
    validateCaseBelongsToWorkspace,
} from '../data/get.repository';
import type { GetPayload } from '../domain/get.payload';
import { getService } from '../presentation/get.service';

jest.mock('../data/get.repository', () => ({
    findCaseTimelineById: jest.fn(),
    validateCaseBelongsToWorkspace: jest.fn(),
}));

const mockedFindCaseTimelineById = jest.mocked(findCaseTimelineById);
const mockedValidateCaseBelongsToWorkspace = jest.mocked(
    validateCaseBelongsToWorkspace,
);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CASE_TIMELINE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440003';

function buildPayload(): GetPayload {
    return {
        case_id: CASE_ID,
        case_timeline_id: CASE_TIMELINE_ID,
    };
}

function buildCaseTimeline(): CaseTimeline {
    return {
        id: CASE_TIMELINE_ID,
        case_id: CASE_ID,
        workspace_id: WORKSPACE_ID,
        file_id: FILE_ID,
        date_iso: '2026-01-15',
        precision: 'day',
        title: 'Audiencia inicial',
        description: 'Se realizó la audiencia inicial.',
        participants: ['Juan Pérez', 'María López'],
        page: 5,
        evidence: 'Acta judicial',
        fingerprint: 'fingerprint-test',
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-01T00:00:00.000Z'),
    };
}

describe('getService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('retorna el timeline cuando el caso existe y el timeline pertenece al caso/workspace', async () => {
        const payload = buildPayload();
        const timeline = buildCaseTimeline();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedFindCaseTimelineById.mockResolvedValue(timeline);

        const result = await getService(payload, WORKSPACE_ID);

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedFindCaseTimelineById).toHaveBeenCalledTimes(1);
        expect(mockedFindCaseTimelineById).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
            CASE_TIMELINE_ID,
        );

        expect(result).toEqual(timeline);
    });

    it('lanza AppError 404 cuando el caso no pertenece al workspace', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(false);

        const promise = getService(payload, WORKSPACE_ID);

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
        expect(mockedFindCaseTimelineById).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando el timeline no existe dentro del caso/workspace', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedFindCaseTimelineById.mockResolvedValue(null);

        const promise = getService(payload, WORKSPACE_ID);

        await expect(promise).rejects.toBeInstanceOf(AppError);
        await expect(promise).rejects.toMatchObject({
            message: CASE_TIMELINE_MESSAGES.TIMELINE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindCaseTimelineById).toHaveBeenCalledTimes(1);
        expect(mockedFindCaseTimelineById).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
            CASE_TIMELINE_ID,
        );
    });

    it('propaga el error cuando findCaseTimelineById falla', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedFindCaseTimelineById.mockRejectedValue(new Error('database failed'));

        await expect(getService(payload, WORKSPACE_ID)).rejects.toThrow(
            'database failed',
        );

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedFindCaseTimelineById).toHaveBeenCalledTimes(1);
    });
});