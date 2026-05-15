import prisma from '../../../../../../config/prisma_client';
import type { CaseEntity } from '../../../../../../types';
import type { CaseEntityDetectSyncRepositoryEntityInput } from '../domain/detect_sync.type';
import { normalizeRefPairs, normName, uniqStrings } from '../utils';

export async function getCaseWorkspaceId(
  case_id: string,
): Promise<{ workspace_id: string } | null> {
  return prisma.cases.findFirst({
    where: { id: case_id },
    select: { workspace_id: true },
  });
}

export async function validateFileBelongsToCase(
  file_id: string,
  case_id: string,
  workspace_id: string,
): Promise<boolean> {
  const found = await prisma.files.findFirst({
    where: { id: file_id, cases_id: case_id, workspace_id },
    select: { id: true },
  });

  return found !== null;
}

export async function listCaseEntities(
  case_id: string,
  workspace_id: string,
): Promise<CaseEntity[]> {
  return prisma.case_entities.findMany({
    where: { case_id, workspace_id },
    orderBy: { created_at: 'desc' },
    select: {
      id: true,
      case_id: true,
      workspace_id: true,

      name: true,
      description: true,
      alias: true,
      rol: true,

      reference_file_ids: true,
      reference_pages: true,

      created_at: true,
      updated_at: true,
    },
  });
}

function mergeRefPairs(
  prev_file_ids: string[],
  prev_pages: number[],
  inc_file_ids: string[],
  inc_pages: number[],
) {
  const a = normalizeRefPairs(prev_file_ids ?? [], prev_pages ?? []);
  const b = normalizeRefPairs(inc_file_ids ?? [], inc_pages ?? []);

  const out_file_ids: string[] = [];
  const out_pages: number[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < a.reference_file_ids.length; i++) {
    const key = `${a.reference_file_ids[i]}:${a.reference_pages[i]}`;
    if (seen.has(key)) continue;

    seen.add(key);
    out_file_ids.push(a.reference_file_ids[i]);
    out_pages.push(a.reference_pages[i]);
  }

  for (let i = 0; i < b.reference_file_ids.length; i++) {
    const key = `${b.reference_file_ids[i]}:${b.reference_pages[i]}`;
    if (seen.has(key)) continue;

    seen.add(key);
    out_file_ids.push(b.reference_file_ids[i]);
    out_pages.push(b.reference_pages[i]);
  }

  return { reference_file_ids: out_file_ids, reference_pages: out_pages };
}

export async function upsertCaseEntitiesMerge(
  case_id: string,
  workspace_id: string,
  incoming: CaseEntityDetectSyncRepositoryEntityInput[],
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const existing = await tx.case_entities.findMany({
      where: { case_id, workspace_id },
      select: {
        name: true,
        description: true,
        alias: true,
        rol: true,
        reference_file_ids: true,
        reference_pages: true,
      },
    });

    const existingByLower = new Map<string, (typeof existing)[number]>();
    for (const e of existing) {
      existingByLower.set(normName(e.name), e);
    }

    const dedup = new Map<string, CaseEntityDetectSyncRepositoryEntityInput>();
    for (const e of incoming) {
      const fixed_name = e.name.trim().replace(/\s+/g, ' ');
      if (!fixed_name) continue;

      const key = normName(fixed_name);

      const current: CaseEntityDetectSyncRepositoryEntityInput = {
        name: fixed_name,
        description: e.description.trim(),
        alias: uniqStrings(e.alias ?? []),
        rol: e.rol,
        reference_file_ids: e.reference_file_ids ?? [],
        reference_pages: e.reference_pages ?? [],
      };

      const prevInc = dedup.get(key);

      if (!prevInc) {
        dedup.set(key, current);
      } else {
        const prevDesc = (prevInc.description ?? '').trim();
        const curDesc = (current.description ?? '').trim();
        prevInc.description = curDesc.length >= prevDesc.length ? curDesc : prevDesc || curDesc;

        prevInc.alias = uniqStrings([...(prevInc.alias ?? []), ...(current.alias ?? [])]);

        if (prevInc.rol === 'OTRO' && current.rol !== 'OTRO') {
          prevInc.rol = current.rol;
        }

        const merged = mergeRefPairs(
          prevInc.reference_file_ids ?? [],
          prevInc.reference_pages ?? [],
          current.reference_file_ids ?? [],
          current.reference_pages ?? [],
        );

        prevInc.reference_file_ids = merged.reference_file_ids;
        prevInc.reference_pages = merged.reference_pages;

        dedup.set(key, prevInc);
      }
    }

    for (const [key, inc] of dedup) {
      const prev = existingByLower.get(key);

      const final_name = prev?.name ?? inc.name;

      const merged_alias = uniqStrings([...(prev?.alias ?? []), ...(inc.alias ?? [])]);

      const final_rol = inc.rol !== 'OTRO' ? inc.rol : (prev?.rol ?? inc.rol);

      const prev_desc = (prev?.description ?? '').trim();
      const inc_desc = (inc.description ?? '').trim();
      const final_desc = inc_desc.length >= prev_desc.length ? inc_desc : prev_desc || inc_desc;

      const merged_refs = mergeRefPairs(
        prev?.reference_file_ids ?? [],
        prev?.reference_pages ?? [],
        inc.reference_file_ids ?? [],
        inc.reference_pages ?? [],
      );

      await tx.case_entities.upsert({
        where: {
          case_id_name: {
            case_id,
            name: final_name,
          },
        },
        create: {
          case_id,
          workspace_id,
          name: final_name,
          description: final_desc,
          alias: merged_alias,
          rol: final_rol,
          reference_file_ids: merged_refs.reference_file_ids,
          reference_pages: merged_refs.reference_pages,
        },
        update: {
          description: final_desc,
          alias: merged_alias,
          rol: final_rol,
          reference_file_ids: merged_refs.reference_file_ids,
          reference_pages: merged_refs.reference_pages,
        },
      });
    }
  });
}
