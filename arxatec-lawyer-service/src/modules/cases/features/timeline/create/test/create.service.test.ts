import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import { AppError } from '../../../../../../utils';
import {
    createCaseTimeline,
    validateCaseBelongsToWorkspace,
    validateTimelineFingerprintExists,
} from '../data/create.repository';
import type { CreatePayload } from '../domain/create.payload';
import { buildFingerprint } from '../../shared';
import { createService } from '../presentation/create.service';

jest.mock('../data/create.repository', () => ({
    createCaseTimeline: jest.fn(),
    validateCaseBelongsToWorkspace: jest.fn(),
    validateTimelineFingerprintExists: jest.fn(),
}));

const mockedCreateCaseTimeline = jest.mocked(createCaseTimeline);
const mockedValidateCaseBelongsToWorkspace = jest.mocked(validateCaseBelongsToWorkspace);
const mockedValidateTimelineFingerprintExists = jest.mocked(
    validateTimelineFingerprintExists,
);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';

function buildPayload(overrides: Partial<CreatePayload> = {}): CreatePayload {
    return {
        case_id: CASE_ID,
        file_id: FILE_ID,
        date_iso: '2026-01-15',
        precision: 'day',
        title: 'Audiencia inicial',
        description: 'Se realizó la audiencia inicial.',
        participants: [' Juan Pérez ', '', 'María López', '   '],
        page: 5,
        evidence: 'Acta judicial',
        ...overrides,
    };
}

describe('createService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('crea un timeline cuando el caso existe y no hay fingerprint duplicado', async () => {
        const payload = buildPayload();
        const expectedDateIso = payload.date_iso ?? null;
        const expectedFingerprint = buildFingerprint(
            expectedDateIso,
            payload.title,
            payload.description,
        );

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateTimelineFingerprintExists.mockResolvedValue(false);
        mockedCreateCaseTimeline.mockResolvedValue();

        await createService(payload, WORKSPACE_ID);

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedValidateTimelineFingerprintExists).toHaveBeenCalledTimes(1);
        expect(mockedValidateTimelineFingerprintExists).toHaveBeenCalledWith(
            CASE_ID,
            expectedFingerprint,
            WORKSPACE_ID,
        );

        expect(mockedCreateCaseTimeline).toHaveBeenCalledTimes(1);
        expect(mockedCreateCaseTimeline).toHaveBeenCalledWith(
            {
                case_id: CASE_ID,
                file_id: FILE_ID,
                date_iso: expectedDateIso,
                precision: 'day',
                title: 'Audiencia inicial',
                description: 'Se realizó la audiencia inicial.',
                participants: ['Juan Pérez', 'María López'],
                page: 5,
                evidence: 'Acta judicial',
                fingerprint: expectedFingerprint,
            },
            WORKSPACE_ID,
        );
    });

    it('usa valores null/default cuando los campos opcionales no llegan', async () => {
        const payload = buildPayload({
            file_id: null,
            date_iso: null,
            precision: 'unknown',
            participants: [],
            page: null,
            evidence: null,
        });

        const expectedFingerprint = buildFingerprint(
            null,
            payload.title,
            payload.description,
        );

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateTimelineFingerprintExists.mockResolvedValue(false);
        mockedCreateCaseTimeline.mockResolvedValue();

        await createService(payload, WORKSPACE_ID);

        expect(mockedCreateCaseTimeline).toHaveBeenCalledWith(
            {
                case_id: CASE_ID,
                file_id: null,
                date_iso: null,
                precision: 'unknown',
                title: 'Audiencia inicial',
                description: 'Se realizó la audiencia inicial.',
                participants: [],
                page: null,
                evidence: null,
                fingerprint: expectedFingerprint,
            },
            WORKSPACE_ID,
        );
    });

    it('lanza AppError 404 cuando el caso no pertenece al workspace', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(false);

        await expect(createService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        await expect(createService(payload, WORKSPACE_ID)).rejects.toBeInstanceOf(AppError);

        expect(mockedValidateTimelineFingerprintExists).not.toHaveBeenCalled();
        expect(mockedCreateCaseTimeline).not.toHaveBeenCalled();
    });

    it('lanza AppError 409 cuando ya existe un timeline con el mismo fingerprint', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateTimelineFingerprintExists.mockResolvedValue(true);

        await expect(createService(payload, WORKSPACE_ID)).rejects.toMatchObject({
            message: CASE_TIMELINE_MESSAGES.TIMELINE_ALREADY_EXISTS,
            statusCode: HttpStatusCodes.CONFLICT.code,
        });

        await expect(createService(payload, WORKSPACE_ID)).rejects.toBeInstanceOf(AppError);

        expect(mockedCreateCaseTimeline).not.toHaveBeenCalled();
    });

    it('propaga el error cuando createCaseTimeline falla', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedValidateTimelineFingerprintExists.mockResolvedValue(false);
        mockedCreateCaseTimeline.mockRejectedValue(new Error('database failed'));

        await expect(createService(payload, WORKSPACE_ID)).rejects.toThrow(
            'database failed',
        );
    });
});