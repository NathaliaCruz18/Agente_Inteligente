import { AppError } from '../../../../../../utils';
import { CASE_ENTITY_MESSAGES, HttpStatusCodes } from '../../../../../../constants';
import type { DetectSyncPayload } from '../domain/detect_sync.payload';
import type { CaseEntityDetectSyncRepositoryEntityInput } from '../domain/detect_sync.type';
import {
  getCaseWorkspaceId,
  listCaseEntities,
  upsertCaseEntitiesMerge,
  validateFileBelongsToCase,
} from '../data/detect_sync.repository';

type ReferenceInput = { file_id: string; page?: number | null };

function normalize_references(references: ReferenceInput[] | undefined): {
  reference_file_ids: string[];
  reference_pages: number[];
} {
  const refs = references ?? [];
  const seen = new Set<string>();
  const reference_file_ids: string[] = [];
  const reference_pages: number[] = [];

  for (const r of refs) {
    const file_id = (r.file_id ?? '').trim();
    const page = r.page;

    if (!file_id) continue;
    if (!Number.isInteger(page) || (page as number) < 1) continue;

    const key = `${file_id}:${page}`;
    if (seen.has(key)) continue;
    seen.add(key);

    reference_file_ids.push(file_id);
    reference_pages.push(page as number);
  }

  return { reference_file_ids, reference_pages };
}

function normalize_ref_pairs(
  reference_file_ids: string[] | undefined,
  reference_pages: number[] | undefined,
): { reference_file_ids: string[]; reference_pages: number[] } | null {
  const fileIds = reference_file_ids ?? [];
  const pages = reference_pages ?? [];

  if (fileIds.length === 0 || pages.length === 0) return null;

  const seen = new Set<string>();
  const out_file_ids: string[] = [];
  const out_pages: number[] = [];
  const len = Math.min(fileIds.length, pages.length);

  for (let i = 0; i < len; i++) {
    const file_id = (fileIds[i] ?? '').trim();
    const page = pages[i];

    if (!file_id) continue;
    if (!Number.isInteger(page) || page < 1) continue;

    const key = `${file_id}:${page}`;
    if (seen.has(key)) continue;
    seen.add(key);

    out_file_ids.push(file_id);
    out_pages.push(page);
  }

  if (out_file_ids.length === 0) return null;
  return { reference_file_ids: out_file_ids, reference_pages: out_pages };
}

export async function detectSyncService(payload: DetectSyncPayload) {
  const found = await getCaseWorkspaceId(payload.case_id);
  if (!found) {
    throw new AppError(CASE_ENTITY_MESSAGES.CASE_NOT_FOUND, HttpStatusCodes.NOT_FOUND.code);
  }

  const workspace_id = found.workspace_id;

  if (payload.workspace_id && payload.workspace_id !== workspace_id) {
    throw new AppError(
      CASE_ENTITY_MESSAGES.CASE_ENTITY_WORKSPACE_MISMATCH,
      HttpStatusCodes.FORBIDDEN.code,
    );
  }

  if (payload.file_id) {
    const ok = await validateFileBelongsToCase(payload.file_id, payload.case_id, workspace_id);
    if (!ok) {
      throw new AppError(
        CASE_ENTITY_MESSAGES.CASE_ENTITY_SYNC_FILE_NOT_FOUND,
        HttpStatusCodes.NOT_FOUND.code,
      );
    }
  }

  const incoming: CaseEntityDetectSyncRepositoryEntityInput[] = (payload.entities ?? []).map(
    (e) => {
      const pairRefs = normalize_ref_pairs(e.reference_file_ids, e.reference_pages);
      const refs = pairRefs ?? normalize_references(e.references);

      return {
        name: e.name,
        description: e.description,
        alias: e.alias ?? [],
        rol: e.rol,
        reference_file_ids: refs.reference_file_ids,
        reference_pages: refs.reference_pages,
      };
    },
  );

  await upsertCaseEntitiesMerge(payload.case_id, workspace_id, incoming);

  await listCaseEntities(payload.case_id, workspace_id);
}
