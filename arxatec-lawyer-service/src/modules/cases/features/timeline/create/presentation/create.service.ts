import { AppError } from '../../../../../../utils';
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { CreatePayload } from '../domain/create.payload';
import type { CreateCaseTimelineInput } from '../data/create.repository';
import {
  createCaseTimeline,
  validateCaseBelongsToWorkspace,
  validateTimelineFingerprintExists,
} from '../data/create.repository';
import { buildFingerprint, normalizeParticipants } from '../../shared';

export async function createService(payload: CreatePayload, workspace_id: string): Promise<void> {
  const exists_case = await validateCaseBelongsToWorkspace(payload.case_id, workspace_id);
  if (!exists_case) {
    throw new AppError(CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const date_iso = payload.date_iso ?? null;
  const participants = normalizeParticipants(payload.participants ?? []);

  const fingerprint = buildFingerprint(date_iso, payload.title, payload.description);

  const exists_timeline = await validateTimelineFingerprintExists(
    payload.case_id,
    fingerprint,
    workspace_id,
  );
  if (exists_timeline) {
    throw new AppError(
      CASE_TIMELINE_MESSAGES.TIMELINE_ALREADY_EXISTS,
      HttpStatusCodes.CONFLICT.code,
    );
  }

  const data: CreateCaseTimelineInput = {
    case_id: payload.case_id,
    file_id: payload.file_id ?? null,

    date_iso,
    precision: payload.precision ?? 'unknown',

    title: payload.title,
    description: payload.description,
    participants,

    page: payload.page ?? null,
    evidence: payload.evidence ?? null,

    fingerprint,
  };

  await createCaseTimeline(data, workspace_id);
}
