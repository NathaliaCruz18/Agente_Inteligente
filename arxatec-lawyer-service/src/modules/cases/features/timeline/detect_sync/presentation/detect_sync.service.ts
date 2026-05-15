import { AppError } from '../../../../../../utils';
import { HttpStatusCodes, CASE_TIMELINE_MESSAGES } from '../../../../../../constants';
import type { DetectSyncTimelinePayload } from '../domain/detect_sync.payload';
import {
  getCaseWorkspaceId,
  listCaseTimeline,
  replaceTimelineByFileOrMerge,
} from '../data/detect_sync.repository';
import { dedupByFingerprint } from '../utils';

export async function detectSyncTimelineService(payload: DetectSyncTimelinePayload) {
  const found = await getCaseWorkspaceId(payload.case_id);
  if (!found) {
    throw new AppError(CASE_TIMELINE_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const workspace_id = found.workspace_id;

  const events = dedupByFingerprint(
    payload.events.map((e) => ({
      date_iso: e.date_iso ?? null,
      precision: e.precision,
      title: e.title,
      description: e.description,
      participants: e.participants ?? [],
      page: e.page ?? null,
      evidence: e.evidence ?? null,
      fingerprint: e.fingerprint,
    })),
  );

  await replaceTimelineByFileOrMerge({
    case_id: payload.case_id,
    workspace_id,
    file_id: payload.file_id,
    events,
  });

  const timeline = await listCaseTimeline(payload.case_id, workspace_id);

  return {
    count: timeline.length,
    timeline,
  };
}
