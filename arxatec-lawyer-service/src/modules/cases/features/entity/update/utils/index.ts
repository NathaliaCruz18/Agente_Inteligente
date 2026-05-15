import { UpdatePayload } from '../domain/update.payload';

export function normalizeReferences(payload: UpdatePayload): {
  reference_file_ids: string[];
  reference_pages: number[];
} {
  const refs = payload.references ?? [];

  const seen = new Set<string>();
  const file_ids: string[] = [];
  const pages: number[] = [];

  for (const r of refs) {
    const page = r.page ?? 0;
    const key = `${r.file_id}:${page}`;

    if (!seen.has(key)) {
      seen.add(key);
      file_ids.push(r.file_id);
      pages.push(page);
    }
  }

  return { reference_file_ids: file_ids, reference_pages: pages };
}
