import { buildFingerprint, normalizeParticipants } from '../../shared';
import { AppError } from '../../../../../../utils';
import { CASE_TIMELINE_MESSAGES, HttpStatusCodes } from '../../../../../../constants';

import type { UpdatePayload } from '../domain/update.payload';
import type { TimelineDatePrecision } from '../../../../../../types';

import {
  getTimelineById,
  updateTimelineRow,
  validateCaseBelongsToWorkspace,
  validateTimelineFingerprintExistsExcludingId,
} from '../data/update.repository';

export async function updateService(payload: UpdatePayload, workspace_id: string): Promise<void> {
  const caseExists = await validateCaseBelongsToWorkspace(payload.case_id, workspace_id);
  if (!caseExists) {
    throw new AppError(CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const current = await getTimelineById(payload.case_timeline_id, payload.case_id, workspace_id);
  if (!current) {
    throw new AppError(CASE_TIMELINE_MESSAGES.TIMELINE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const nextDateIso = payload.date_iso === undefined ? current.date_iso : payload.date_iso ?? null;

  const nextTitle = payload.title === undefined ? current.title : payload.title;
  const nextDescription = payload.description === undefined ? current.description : payload.description;

  const nextPrecision: TimelineDatePrecision =
    payload.precision === undefined ? current.precision : payload.precision;

  const nextParticipants =
    payload.participants === undefined
      ? current.participants
      : normalizeParticipants(payload.participants);

  const nextPage = payload.page === undefined ? current.page : payload.page ?? null;
  const nextEvidence = payload.evidence === undefined ? current.evidence : payload.evidence ?? null;

  const nextFingerprint = buildFingerprint(nextDateIso, nextTitle, nextDescription);

  const existsDuplicate = await validateTimelineFingerprintExistsExcludingId(
    current.case_id,
    nextFingerprint,
    workspace_id,
    current.id,
  );
  if (existsDuplicate) {
    throw new AppError(CASE_TIMELINE_MESSAGES.TIMELINE_ALREADY_EXISTS, HttpStatusCodes.CONFLICT.code);
  }

  await updateTimelineRow({
    id: current.id,
    date_iso: nextDateIso,
    precision: nextPrecision,
    title: nextTitle,
    description: nextDescription,
    participants: nextParticipants,
    page: nextPage,
    evidence: nextEvidence,
    fingerprint: nextFingerprint,
  });
}
