import type {
  CaseEntity,
  CaseEntityReference,
  CaseEntityWithReferences,
} from '../../../../../../types';

export function mapEntityWithReferences(
  entity: CaseEntity,
  fileNamesById: Map<string, string>,
): CaseEntityWithReferences {
  const references: CaseEntityReference[] = [];

  const { reference_file_ids, reference_pages, ...entityWithoutRawReferences } = entity;

  const refs_len = Math.min(reference_file_ids.length, reference_pages.length);

  for (let i = 0; i < refs_len; i += 1) {
    const file_id = reference_file_ids[i];
    const page_raw = reference_pages[i];
    const file_name = fileNamesById.get(file_id) ?? null;

    references.push({
      file_id,
      file_name,
      ...(page_raw > 0 ? { page: page_raw } : {}),
    });
  }

  return {
    ...entityWithoutRawReferences,
    references,
  };
}