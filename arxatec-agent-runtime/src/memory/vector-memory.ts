import type { WorkspaceId } from '../shared';

export interface VectorRecord {
  id: string;
  workspaceId: WorkspaceId;
  namespace: string;
  text: string;
  vector: number[];
  metadata?: Record<string, unknown>;
}

export class VectorMemoryStore {
  private readonly records: VectorRecord[] = [];
  private readonly dimensions: number;

  constructor(dimensions: number) {
    this.dimensions = dimensions;
  }

  upsert(record: Omit<VectorRecord, 'id'> & { id?: string }): VectorRecord {
    const id = record.id ?? `vec-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    const normalized = this.normalize(record.vector);
    const full: VectorRecord = { ...record, id, vector: normalized };
    const idx = this.records.findIndex((r) => r.id === id);
    if (idx >= 0) this.records[idx] = full;
    else this.records.push(full);
    return full;
  }

  search(
    workspaceId: WorkspaceId,
    namespace: string,
    queryVector: number[],
    topK = 8,
  ): Array<VectorRecord & { score: number }> {
    const q = this.normalize(queryVector);
    return this.records
      .filter((r) => r.workspaceId === workspaceId && r.namespace === namespace)
      .map((r) => ({ ...r, score: this.cosine(q, r.vector) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  private normalize(vector: number[]): number[] {
    if (vector.length === this.dimensions) return vector;
    if (vector.length > this.dimensions) return vector.slice(0, this.dimensions);
    return [...vector, ...Array(this.dimensions - vector.length).fill(0)];
  }

  private cosine(a: number[], b: number[]): number {
    let dot = 0;
    let na = 0;
    let nb = 0;
    for (let i = 0; i < a.length; i += 1) {
      dot += a[i] * b[i];
      na += a[i] * a[i];
      nb += b[i] * b[i];
    }
    const denom = Math.sqrt(na) * Math.sqrt(nb);
    return denom === 0 ? 0 : dot / denom;
  }
}
