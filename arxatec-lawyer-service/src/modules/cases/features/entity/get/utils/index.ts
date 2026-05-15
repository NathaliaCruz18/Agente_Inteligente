import type {
  CaseEntity,
  CaseEntityReference,
  CaseEntityWithReferences,
} from '../../../../../../types';

export function toEntityWithReferences(entity: CaseEntity): CaseEntityWithReferences {
  const references: CaseEntityReference[] = [];

  const { reference_file_ids, reference_pages, ...entityWithoutRawReferences } = entity;

  const len = Math.min(reference_file_ids.length, reference_pages.length);

  for (let i = 0; i < len; i += 1) {
    const file_id = reference_file_ids[i];
    const page = reference_pages[i];

    references.push({
      file_id,
      ...(page > 0 ? { page } : {}),
    });
  }

  return {
    ...entityWithoutRawReferences,
    references,
  };
}