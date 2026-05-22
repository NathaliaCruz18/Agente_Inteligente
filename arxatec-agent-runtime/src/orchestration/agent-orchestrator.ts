import {
  AgentTurnInputSchema,
  type AgentTurnInput,
  type AgentTurnResult,
  type AssistantPort,
  type LawyerServicePort,
  type PersistencePort,
  type SseEmitter,
  type SseOutboundEvent,
} from '../contracts';
import type { RuntimeConfig } from '../config';
import type { Logger } from '../telemetry';
import type { InMemoryMetrics } from '../telemetry';
import type { EventBus } from '../events';
import { createDomainEvent } from '../events';
import type { PlannerEngine } from '../planner/planner-engine';
import type { ReasoningLoop } from '../reasoning/reasoning-loop';
import type { PolicyEngine } from '../policies/policy-engine';
import { AgentRunStateMachine } from '../state-machine/agent-run-machine';
import type { WorkflowRegistry } from '../workflows/registry';
import type { MultiAgentOrchestrator } from '../agents/multi-agent-orchestrator';
import type { LegalRetrievalPipeline } from '../retrieval/legal-retrieval-pipeline';
import type { AuditLogger } from '../audit/audit-logger';
import type { LegalMemoryService } from '../legal-memory/legal-memory-service';
import type { ToolRegistry } from '../tools/registry';
import { ExecutionGraph } from '../execution-graph/execution-graph';
import { createRunId } from '../shared';
import { withRetry } from '../retries';
import { validateAgentAnswer } from './execution-validator';
import { DEFAULT_STEPS, emitPatchPlanFromWordContext, emitTimelineFlow } from './agent-stream-helpers';

export interface AgentOrchestratorDeps {
  config: RuntimeConfig;
  logger: Logger;
  metrics: InMemoryMetrics;
  eventBus: EventBus;
  lawyerService: LawyerServicePort;
  assistant: AssistantPort;
  persistence?: PersistencePort;
  planner: PlannerEngine;
  reasoning: ReasoningLoop;
  policies: PolicyEngine;
  workflows: WorkflowRegistry;
  multiAgent: MultiAgentOrchestrator;
  retrieval: LegalRetrievalPipeline;
  audit: AuditLogger;
  legalMemory: LegalMemoryService;
  tools: ToolRegistry;
}

export class AgentOrchestrator {
  constructor(private readonly deps: AgentOrchestratorDeps) {}

  async executeTurn(
    rawInput: AgentTurnInput,
    emit: SseEmitter,
    signal?: AbortSignal,
  ): Promise<AgentTurnResult> {
    const input = AgentTurnInputSchema.parse(rawInput);
    const runId = input.runId ?? createRunId();
    const log = this.deps.logger.child({ runId, workspaceId: input.workspaceId });

    const policy = this.deps.policies.evaluateTurn(input);
    if (!policy.allowed) {
      await emit({ event: 'error', data: policy.reasons.join('; ') });
      return { runId, finalMessage: '', completed: false };
    }

    const sm = new AgentRunStateMachine();
    const publish = async (type: Parameters<typeof createDomainEvent>[0], payload: Record<string, unknown>) => {
      const ev = createDomainEvent(type, input.workspaceId, runId, payload);
      await this.deps.eventBus.publish(ev);
      await this.deps.lawyerService.emitRunEvent(input.workspaceId, runId, ev);
    };

    try {
      sm.transition('planning');
      await publish('run.planning', { message: input.message });

      await emitTimelineFlow(emit, DEFAULT_STEPS.slice(0, 4), async (stepId) => {
        if (stepId === 'analyze') {
          await emit({ event: 'status', data: 'Analizando documento…' });
        }
        if (stepId === 'retrieve') {
          await emit({ event: 'status', data: 'Recuperando fuentes legales…' });
        }
      });

      const plan = await this.deps.planner.createPlan({
        message: input.message,
        hasCase: Boolean(input.caseId),
        hasWordContext: Boolean(input.wordContext),
        workflowId: input.workflowId,
      });

      const graph = new ExecutionGraph(plan);
      await emit({
        event: 'agent_decision_graph',
        data: graph.toDecisionGraphJson(),
      });

      if (this.deps.persistence) {
        await this.deps.persistence.saveUserMessage({
          workspaceId: input.workspaceId,
          conversationId: input.conversationId,
          content: input.message,
          role: input.role,
          caseId: input.caseId,
        });
      }

      sm.transition('retrieving');
      await publish('run.retrieving', {});
      await emit({ event: 'status', data: 'Recuperando contexto legal…' });

      const explainability = await this.deps.retrieval.retrieve({
        workspaceId: input.workspaceId,
        runId,
        message: input.message,
        caseId: input.caseId,
        wordContext: input.wordContext,
      });

      sm.transition('reasoning');
      await publish('run.reasoning', {});

      const reasoningResult = await withRetry(
        'multi-agent-reasoning',
        () =>
          this.deps.multiAgent.runCoordinated({
            workspaceId: input.workspaceId,
            runId,
            userId: input.userId,
            conversationId: input.conversationId,
            message: input.message,
            caseId: input.caseId,
            plan,
            explainability,
            wordPlainText: input.wordContext?.plainText,
          }),
        {
          maxAttempts: this.deps.config.env.RUNTIME_MAX_RETRY_ATTEMPTS,
          baseDelayMs: 400,
          maxDelayMs: 4000,
        },
      );

      let streamedAnswer = '';
      const caseDetail =
        input.caseId && this.deps.persistence
          ? await this.deps.persistence.loadCaseContext(input.workspaceId, input.caseId)
          : null;

      await emit({ event: 'status', data: 'Consultando motor RAG del asistente…' });

      const enrichedQuestion = [
        input.message,
        reasoningResult.answer ? `\n\n[Análisis preliminar del agente]\n${reasoningResult.answer}` : '',
      ].join('');

      const streamResult = await withRetry(
        'assistant-stream',
        () =>
          this.deps.assistant.streamQuery({
            workspaceId: input.workspaceId,
            conversationId: input.conversationId,
            question: enrichedQuestion,
            caseId: input.caseId,
            caseDetail: caseDetail ?? undefined,
            signal,
            onEvent: async (event: SseOutboundEvent) => {
              if (event.event === 'message') streamedAnswer += event.data;
              if (
                event.event !== 'agent_decision_graph' &&
                event.event !== 'agent_patch_plan' &&
                event.event !== 'agent_patch_item' &&
                event.event !== 'agent_timeline_step' &&
                event.event !== 'agent_execution_summary'
              ) {
                await emit(event);
              }
            },
          }),
        {
          maxAttempts: this.deps.config.env.RUNTIME_MAX_RETRY_ATTEMPTS,
          baseDelayMs: 500,
          maxDelayMs: 5000,
        },
      );

      const finalMessage = streamResult.fullText || streamedAnswer || reasoningResult.answer;

      const validation = validateAgentAnswer(input.message, finalMessage);
      if (!validation.valid) {
        log.warn('validation issues', { issues: validation.issues });
      }

      if (policy.requiresHumanApproval) {
        sm.transition('awaiting_human');
        await publish('run.awaiting_human', { issues: validation.issues });
        await emit({ event: 'status', data: 'Esperando aprobación humana para aplicar cambios.' });
      }

      if (input.wordContext) {
        const waitingStep = {
          id: 'approval',
          label: 'Esperando aprobación de cambios',
          status: 'waiting' as const,
        };
        await emit({
          event: 'agent_timeline_step',
          data: JSON.stringify(waitingStep),
        });
        await emitPatchPlanFromWordContext(emit, {
          instruction: input.message,
          wordContext: input.wordContext,
          jurisdiction: policy.jurisdiction,
        });
      }

      await this.deps.legalMemory.storeTurnMemory({
        workspaceId: input.workspaceId,
        runId,
        userMessage: input.message,
        assistantMessage: finalMessage,
        explainability: reasoningResult.explainability,
      });

      if (this.deps.persistence) {
        await this.deps.persistence.saveAssistantMessage({
          workspaceId: input.workspaceId,
          conversationId: input.conversationId,
          content: finalMessage,
        });
        await this.deps.persistence.persistExplainability(
          input.workspaceId,
          runId,
          reasoningResult.explainability,
        );
      }

      await this.deps.audit.record({
        workspaceId: input.workspaceId,
        runId,
        userId: input.userId,
        action: 'turn.completed',
        payload: { planId: plan.id, validation },
      });

      sm.transition('completed');
      await publish('run.completed', { length: finalMessage.length });
      await emit({ event: 'done', data: '[DONE]' });

      this.deps.metrics.counter('agent.turn.completed').inc({ workspace: input.workspaceId });

      return { runId, finalMessage, completed: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      log.error('turn failed', { message });
      sm.transition('failed');
      await publish('run.failed', { message });
      await emit({ event: 'error', data: message });
      await emit({ event: 'done', data: '[DONE]' });
      return { runId, finalMessage: '', completed: false };
    }
  }
}
