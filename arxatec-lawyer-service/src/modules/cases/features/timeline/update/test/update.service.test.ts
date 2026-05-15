
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CaseTimeline } from '../../../../../../types';
import { AppError } from '../../../../../../utils';
import {
    getTimelineById,
    updateTimelineRow,
    validateCaseBelongsToWorkspace,
    validateTimelineFingerprintExistsExcludingId,
} from '../data/update.repository';
import type { UpdatePayload } from '../domain/update.payload';
import { updateService } from '../presentation/update.service';
import { buildFingerprint } from '../../shared';

jest.mock('../data/update.repository', () => ({
    getTimelineById: jest.fn(),
    updateTimelineRow: jest.fn(),
    validateCaseBelongsToWorkspace: jest.fn(),
    validateTimelineFingerprintExistsExcludingId: jest.fn(),
}));

const mockedGetTimelineById = jest.mocked(getTimelineById);
const mockedUpdateTimelineRow = jest.mocked(updateTimelineRow);
const mockedValidateCaseBelongsToWorkspace = jest.mocked(validateCaseBelongsToWorkspace);
const mockedValidateTimelineFingerprintExistsExcludingId = jest.mocked(
    validateTimelineFingerprintExistsExcludingId,
);

const CASE_ID = '550e8400-e29b-41d4-a716-446655440000';
const CASE_TIMELINE_ID = '550e8400-e29b-41d4-a716-446655440001';
const WORKSPACE_ID = '550e8400-e29b-41d4-a716-446655440002';
const FILE_ID = '550e8400-e29b-41d4-a716-446655440003';


function buildPayload(overrides: Partial<UpdatePayload> = {}): UpdatePayload {
    return {
        case_id: CASE_ID,
        case_timeline_id: CASE_TIMELINE_ID,
        title: 'Audiencia actualizada',
        ...overrides,
    };
}

function buildCurrentTimeline(overrides: Partial<CaseTimeline> = {}): CaseTimeline {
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
        fingerprint: 'old-fingerprint',
        created_at: new Date('2026-01-01T00:00:00.000Z'),
        updated_at: new Date('2026-01-01T00:00:00.000Z'),
        ...overrides,
    };
}

describe('updateService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('actualiza un timeline usando campos nuevos y conservando los no enviados', async () => {
        const payload = buildPayload({
            title: 'Audiencia actualizada',
            participants: [' Juan Pérez ', '', ' María López '],
            evidence: 'Nueva evidencia',
        });
        const current = buildCurrentTimeline();

        const expectedFingerprint = buildFingerprint(
            current.date_iso,
            'Audiencia actualizada',
            current.description,
        );

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedGetTimelineById.mockResolvedValue(current);
        mockedValidateTimelineFingerprintExistsExcludingId.mockResolvedValue(false);
        mockedUpdateTimelineRow.mockResolvedValue();

        await updateService(payload, WORKSPACE_ID);

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledWith(
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedGetTimelineById).toHaveBeenCalledTimes(1);
        expect(mockedGetTimelineById).toHaveBeenCalledWith(
            CASE_TIMELINE_ID,
            CASE_ID,
            WORKSPACE_ID,
        );

        expect(mockedValidateTimelineFingerprintExistsExcludingId).toHaveBeenCalledTimes(1);
        expect(mockedValidateTimelineFingerprintExistsExcludingId).toHaveBeenCalledWith(
            CASE_ID,
            expectedFingerprint,
            WORKSPACE_ID,
            CASE_TIMELINE_ID,
        );

        expect(mockedUpdateTimelineRow).toHaveBeenCalledTimes(1);
        expect(mockedUpdateTimelineRow).toHaveBeenCalledWith({
            id: CASE_TIMELINE_ID,
            date_iso: current.date_iso,
            precision: current.precision,
            title: 'Audiencia actualizada',
            description: current.description,
            participants: ['Juan Pérez', 'María López'],
            page: current.page,
            evidence: 'Nueva evidencia',
            fingerprint: expectedFingerprint,
        });
    });

    it('permite limpiar date_iso, page y evidence enviando null', async () => {
        const payload = buildPayload({
            date_iso: null,
            page: null,
            evidence: null,
        });
        const current = buildCurrentTimeline();

        const expectedFingerprint = buildFingerprint(
            null,
            'Audiencia actualizada',
            current.description,
        );

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedGetTimelineById.mockResolvedValue(current);
        mockedValidateTimelineFingerprintExistsExcludingId.mockResolvedValue(false);
        mockedUpdateTimelineRow.mockResolvedValue();

        await updateService(payload, WORKSPACE_ID);

        expect(mockedUpdateTimelineRow).toHaveBeenCalledWith({
            id: CASE_TIMELINE_ID,
            date_iso: null,
            precision: current.precision,
            title: 'Audiencia actualizada',
            description: current.description,
            participants: current.participants,
            page: null,
            evidence: null,
            fingerprint: expectedFingerprint,
        });
    });

    it('actualiza todos los campos editables cuando vienen en payload', async () => {
        const payload = buildPayload({
            date_iso: '2026-02-20',
            precision: 'month',
            title: 'Nuevo título',
            description: 'Nueva descripción',
            participants: ['Cliente', 'Abogado'],
            page: 10,
            evidence: 'Nueva evidencia',
        });
        const current = buildCurrentTimeline();

        const expectedFingerprint = buildFingerprint(
            '2026-02-20',
            'Nuevo título',
            'Nueva descripción',
        );

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedGetTimelineById.mockResolvedValue(current);
        mockedValidateTimelineFingerprintExistsExcludingId.mockResolvedValue(false);
        mockedUpdateTimelineRow.mockResolvedValue();

        await updateService(payload, WORKSPACE_ID);

        expect(mockedUpdateTimelineRow).toHaveBeenCalledWith({
            id: CASE_TIMELINE_ID,
            date_iso: '2026-02-20',
            precision: 'month',
            title: 'Nuevo título',
            description: 'Nueva descripción',
            participants: ['Cliente', 'Abogado'],
            page: 10,
            evidence: 'Nueva evidencia',
            fingerprint: expectedFingerprint,
        });
    });

    it('lanza AppError 404 cuando el caso no pertenece al workspace', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(false);

        const promise = updateService(payload, WORKSPACE_ID);

        await expect(promise).rejects.toBeInstanceOf(AppError);
        await expect(promise).rejects.toMatchObject({
            message: CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedGetTimelineById).not.toHaveBeenCalled();
        expect(mockedValidateTimelineFingerprintExistsExcludingId).not.toHaveBeenCalled();
        expect(mockedUpdateTimelineRow).not.toHaveBeenCalled();
    });

    it('lanza AppError 404 cuando el timeline no existe', async () => {
        const payload = buildPayload();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedGetTimelineById.mockResolvedValue(null);

        const promise = updateService(payload, WORKSPACE_ID);

        await expect(promise).rejects.toBeInstanceOf(AppError);
        await expect(promise).rejects.toMatchObject({
            message: CASE_TIMELINE_MESSAGES.TIMELINE_NOT_FOUND,
            statusCode: HttpStatusCodes.NOT_FOUND.code,
        });

        expect(mockedValidateCaseBelongsToWorkspace).toHaveBeenCalledTimes(1);
        expect(mockedGetTimelineById).toHaveBeenCalledTimes(1);
        expect(mockedValidateTimelineFingerprintExistsExcludingId).not.toHaveBeenCalled();
        expect(mockedUpdateTimelineRow).not.toHaveBeenCalled();
    });

    it('lanza AppError 409 cuando el nuevo fingerprint ya existe en otro timeline', async () => {
        const payload = buildPayload({
            title: 'Audiencia duplicada',
        });
        const current = buildCurrentTimeline();

        const expectedFingerprint = buildFingerprint(
            current.date_iso,
            'Audiencia duplicada',
            current.description,
        );

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedGetTimelineById.mockResolvedValue(current);
        mockedValidateTimelineFingerprintExistsExcludingId.mockResolvedValue(true);

        const promise = updateService(payload, WORKSPACE_ID);

        await expect(promise).rejects.toBeInstanceOf(AppError);
        await expect(promise).rejects.toMatchObject({
            message: CASE_TIMELINE_MESSAGES.TIMELINE_ALREADY_EXISTS,
            statusCode: HttpStatusCodes.CONFLICT.code,
        });

        expect(mockedValidateTimelineFingerprintExistsExcludingId).toHaveBeenCalledWith(
            CASE_ID,
            expectedFingerprint,
            WORKSPACE_ID,
            CASE_TIMELINE_ID,
        );
        expect(mockedUpdateTimelineRow).not.toHaveBeenCalled();
    });

    it('propaga el error cuando updateTimelineRow falla', async () => {
        const payload = buildPayload();
        const current = buildCurrentTimeline();

        mockedValidateCaseBelongsToWorkspace.mockResolvedValue(true);
        mockedGetTimelineById.mockResolvedValue(current);
        mockedValidateTimelineFingerprintExistsExcludingId.mockResolvedValue(false);
        mockedUpdateTimelineRow.mockRejectedValue(new Error('database failed'));

        await expect(updateService(payload, WORKSPACE_ID)).rejects.toThrow('database failed');

        expect(mockedUpdateTimelineRow).toHaveBeenCalledTimes(1);
    });
});