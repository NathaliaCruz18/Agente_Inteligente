import type { EmbeddingService } from '../embeddings/embedding-service';
import type { VectorMemoryStore } from '../memory/vector-memory';

export class SemanticSearchService {
  constructor(
    private readonly vector: VectorMemoryStore,
    private readonly embeddings: EmbeddingService,
  ) {}

  async search(workspaceId: string, namespace: string, query: string, topK = 8) {
    const vector = await this.embeddings.embedText(query);
    return this.vector.search(workspaceId, namespace, vector, topK);
  }
}
