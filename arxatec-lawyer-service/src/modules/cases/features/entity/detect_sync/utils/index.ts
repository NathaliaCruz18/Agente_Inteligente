export function normName(name: string) {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function uniqStrings(arr: string[]) {
  const out: string[] = [];
  const seen = new Set<string>();

  for (const s of arr) {
    const v = s.trim();
    if (!v) continue;

    const k = v.toLowerCase();
    if (seen.has(k)) continue;

    seen.add(k);
    out.push(v);
  }

  return out;
}

export function normalizeRefPairs(file_ids: string[], pages: number[]) {
  const out_file_ids: string[] = [];
  const out_pages: number[] = [];
  const seen = new Set<string>();

  const len = Math.min(file_ids.length, pages.length);

  for (let i = 0; i < len; i++) {
    const file_id = file_ids[i];
    const page = pages[i] ?? 0;

    const key = `${file_id}:${page}`;
    if (seen.has(key)) continue;

    seen.add(key);
    out_file_ids.push(file_id);
    out_pages.push(page);
  }

  return { reference_file_ids: out_file_ids, reference_pages: out_pages };
}

export function normalizeReferences(
  file_id_fallback: string | undefined,
  references: { file_id: string; page?: number | null }[],
): { reference_file_ids: string[]; reference_pages: number[] } {
  const refs = references ?? [];
  const seen = new Set<string>();
  const reference_file_ids: string[] = [];
  const reference_pages: number[] = [];

  const effective_refs =
    refs.length > 0 ? refs : file_id_fallback ? [{ file_id: file_id_fallback, page: null }] : [];

  for (const r of effective_refs) {
    const page = r.page ?? 0;
    const key = `${r.file_id}:${page}`;

    if (seen.has(key)) continue;
    seen.add(key);

    reference_file_ids.push(r.file_id);
    reference_pages.push(page);
  }

  return { reference_file_ids, reference_pages };
}
