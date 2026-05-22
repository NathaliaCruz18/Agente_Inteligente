import type { AssistantPort, ExplainabilityBundle, RetrievalHit } from '../contracts';
import type { LegalMemoryService } from '../legal-memory/legal-memory-service';
import { createStepId, isoNow } from '../shared';

export class LegalRetrievalPipeline {
  constructor(
    private readonly assistant: AssistantPort,
    private readonly legalMemory: LegalMemoryService,
  ) {}

  async retrieve(input: {
    workspaceId: string;
    runId: string;
    message: string;
    caseId?: string;
    wordContext?: import('../contracts').WordDocumentContext;
  }): Promise<ExplainabilityBundle> {
    const memoryHits = await this.legalMemory.recallSimilar(input.workspaceId, input.message);

    if (input.wordContext) {
      const fromAssistant = await this.assistant.retrieveAndReason({
        workspaceId: input.workspaceId,
        context: input.wordContext,
        runId: input.runId,
        caseId: input.caseId,
      });
      return {
        ...fromAssistant.explainability,
        retrieval: [...(fromAssistant.explainability.retrieval ?? []), ...memoryHits],
      };
    }

    return {
      intent: input.message.slice(0, 120),
      taskType: input.caseId ? 'case_assistant' : 'general_legal',
      reasoningSteps: [
        {
          id: createStepId('step'),
          label: 'Recuperación local',
          detail: 'Memoria vectorial del runtime',
          ts: isoNow(),
        },
      ],
      retrieval: memoryHits,
      risks: [],
      confidence: 0.75,
    };
  }

  mergeHits(...groups: RetrievalHit[][]): RetrievalHit[] {
    const map = new Map<string, RetrievalHit>();
    for (const group of groups) {
      for (const hit of group) {
        map.set(`${hit.collection}:${hit.pointId}`, hit);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.score - a.score);
  }
}
