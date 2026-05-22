import type { RunId, WorkspaceId } from '../shared';
import { isoNow } from '../shared';

export interface EpisodicRecord {
  id: string;
  workspaceId: WorkspaceId;
  runId: RunId;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export class EpisodicMemoryStore {
  private readonly records: EpisodicRecord[] = [];

  append(record: Omit<EpisodicRecord, 'id' | 'createdAt'>): EpisodicRecord {
    const full: EpisodicRecord = {
      ...record,
      id: `mem-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      createdAt: isoNow(),
    };
    this.records.push(full);
    return full;
  }

  getRecent(workspaceId: WorkspaceId, runId: RunId, limit = 20): EpisodicRecord[] {
    return this.records
      .filter((r) => r.workspaceId === workspaceId && r.runId === runId)
      .slice(-limit);
  }

  searchByKeyword(workspaceId: WorkspaceId, query: string, limit = 10): EpisodicRecord[] {
    const q = query.toLowerCase();
    return this.records
      .filter((r) => r.workspaceId === workspaceId && r.content.toLowerCase().includes(q))
      .slice(-limit);
  }
}
