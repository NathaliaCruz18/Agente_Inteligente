import type { ExplainabilityBundle, ReasoningStep } from '../contracts';
import type { OpenAiClient } from '../openai/client';
import type { ToolRegistry } from '../tools/registry';
import type { ToolContext } from '../tools/types';
import type { LegalRetrievalPipeline } from '../retrieval/legal-retrieval-pipeline';
import type { AgentPlan, PlanTask } from '../planner/plan-schema';
import { LEGAL_REASONING_SYSTEM_PROMPT } from '../prompts/templates';
import { createStepId, isoNow } from '../shared';
import { reflectOnAnswer } from './reflection';

export interface ReasoningLoopInput {
  workspaceId: string;
  runId: string;
  userId: string;
  conversationId: string;
  message: string;
  caseId?: string;
  plan: AgentPlan;
  explainability: ExplainabilityBundle;
  wordPlainText?: string;
}

export interface ReasoningLoopResult {
  answer: string;
  explainability: ExplainabilityBundle;
  toolOutputs: Record<string, unknown>;
}

export class ReasoningLoop {
  constructor(
    private readonly deps: {
      openai: OpenAiClient;
      tools: ToolRegistry;
      retrieval: LegalRetrievalPipeline;
      maxIterations: number;
      reflectionEnabled: boolean;
    },
  ) {}

  async run(input: ReasoningLoopInput): Promise<ReasoningLoopResult> {
    const steps: ReasoningStep[] = [...(input.explainability.reasoningSteps ?? [])];
    const toolOutputs: Record<string, unknown> = {};
    const ctx: ToolContext = {
      workspaceId: input.workspaceId,
      runId: input.runId,
      userId: input.userId,
      conversationId: input.conversationId,
      caseId: input.caseId,
      message: input.message,
    };

    for (const task of input.plan.tasks) {
      await this.executeTask(task, input, ctx, steps, toolOutputs);
    }

    let answer = await this.synthesize(input, steps, toolOutputs);

    if (this.deps.reflectionEnabled) {
      for (let i = 0; i < this.deps.maxIterations; i += 1) {
        const reflection = await reflectOnAnswer(this.deps.openai, input.message, answer);
        steps.push({
          id: createStepId('reflect'),
          label: `Reflexión ${i + 1}`,
          detail: reflection.feedback,
          ts: isoNow(),
        });
        if (reflection.approved) break;
        const improved = await this.deps.openai.chat([
          { role: 'system', content: LEGAL_REASONING_SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Mejora la respuesta.\nConsulta: ${input.message}\nRespuesta actual: ${answer}\nFeedback: ${reflection.feedback}`,
          },
        ]);
        answer = improved.content;
      }
    }

    return {
      answer,
      toolOutputs,
      explainability: {
        ...input.explainability,
        reasoningSteps: steps,
        confidence: 0.85,
      },
    };
  }

  private async executeTask(
    task: PlanTask,
    input: ReasoningLoopInput,
    ctx: ToolContext,
    steps: ReasoningStep[],
    toolOutputs: Record<string, unknown>,
  ): Promise<void> {
    steps.push({
      id: task.id,
      label: task.label,
      detail: `Ejecutando ${task.type}`,
      ts: isoNow(),
    });

    if (task.type === 'tool' && task.toolName) {
      const output = await this.deps.tools.invoke(
        task.toolName,
        task.toolInput ?? { text: input.message },
        ctx,
      );
      toolOutputs[task.toolName] = output;
    }

    if (task.type === 'retrieve') {
      const bundle = await this.deps.retrieval.retrieve({
        workspaceId: input.workspaceId,
        runId: input.runId,
        message: input.message,
        caseId: input.caseId,
      });
      input.explainability.retrieval = this.deps.retrieval.mergeHits(
        input.explainability.retrieval ?? [],
        bundle.retrieval ?? [],
      );
    }
  }

  private async synthesize(
    input: ReasoningLoopInput,
    steps: ReasoningStep[],
    toolOutputs: Record<string, unknown>,
  ): Promise<string> {
    const context = [
      `Plan: ${input.plan.goal}`,
      `Pasos: ${steps.map((s) => s.label).join(' → ')}`,
      `Herramientas: ${JSON.stringify(toolOutputs).slice(0, 4000)}`,
      input.wordPlainText ? `Documento Word (extracto): ${input.wordPlainText.slice(0, 3000)}` : '',
    ].join('\n');

    if (this.deps.openai.isConfigured) {
      const response = await this.deps.openai.chat([
        { role: 'system', content: LEGAL_REASONING_SYSTEM_PROMPT },
        { role: 'user', content: `${input.message}\n\n---\n${context}` },
      ]);
      return response.content;
    }

    return `Análisis jurídico (modo determinista):\n${context}\n\nRespuesta orientativa para: ${input.message}`;
  }
}
