import type { OpenAiClient } from '../openai/client';

export class EmbeddingService {
  constructor(private readonly openai: OpenAiClient) {}

  async embedText(text: string): Promise<number[]> {
    const [vector] = await this.openai.embed([text]);
    return vector;
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    return this.openai.embed(texts);
  }

  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length || a.length === 0) return 0;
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
