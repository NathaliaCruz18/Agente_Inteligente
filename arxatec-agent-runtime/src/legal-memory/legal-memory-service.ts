import type { ExplainabilityBundle, RetrievalHit } from '../contracts';
import type { EpisodicMemoryStore } from '../memory/episodic-memory';
import type { VectorMemoryStore } from '../memory/vector-memory';
import type { EmbeddingService } from '../embeddings/embedding-service';
import type { RunId, WorkspaceId } from '../shared';

export class LegalMemoryService {
  constructor(
    private readonly episodic: EpisodicMemoryStore,
    private readonly vector: VectorMemoryStore,
    private readonly embeddings: EmbeddingService,
  ) {}

  async storeTurnMemory(input: {
    workspaceId: WorkspaceId;
    runId: RunId;
    userMessage: string;
    assistantMessage: string;
    explainability?: ExplainabilityBundle;
  }): Promise<void> {
    this.episodic.append({
      workspaceId: input.workspaceId,
      runId: input.runId,
      role: 'user',
      content: input.userMessage,
    });
    this.episodic.append({
      workspaceId: input.workspaceId,
      runId: input.runId,
      role: 'assistant',
      content: input.assistantMessage,
      metadata: input.explainability ? { explainability: input.explainability } : undefined,
    });

    const vector = await this.embeddings.embedText(
      `${input.userMessage}\n${input.assistantMessage}`.slice(0, 8000),
    );
    this.vector.upsert({
      workspaceId: input.workspaceId,
      namespace: 'legal-turns',
      text: input.userMessage,
      vector,
      metadata: { runId: input.runId },
    });
  }

  async recallSimilar(workspaceId: WorkspaceId, query: string, topK = 5): Promise<RetrievalHit[]> {
    const vector = await this.embeddings.embedText(query);
    const hits = this.vector.search(workspaceId, 'legal-turns', vector, topK);
    return hits.map((h) => ({
      collection: 'legal-turns',
      pointId: h.id,
      score: h.score,
      excerpt: h.text.slice(0, 500),
    }));
  }

  getEpisodicContext(workspaceId: WorkspaceId, runId: RunId): string {
    return this.episodic
      .getRecent(workspaceId, runId, 12)
      .map((r) => `[${r.role}] ${r.content}`)
      .join('\n');
  }
}
