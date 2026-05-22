import type { AgentTimelineStep } from '../contracts/agent-events';
import type { SseEmitter } from '../contracts';
import { generateLegalPatchPlan } from '../patch-engine/patch-generator';
import { verifyPatchBatch } from '../patch-engine/patch-verifier';
import type { WordDocumentContext } from '../contracts';

const DEFAULT_STEPS: Array<{ id: string; label: string }> = [
  { id: 'analyze', label: 'Analizando documento jurídico' },
  { id: 'risks', label: 'Detectando cláusulas y riesgos' },
  { id: 'retrieve', label: 'Recuperando normativa y jurisprudencia' },
  { id: 'compare', label: 'Comparando cláusulas' },
  { id: 'patches', label: 'Generando modificaciones' },
  { id: 'approval', label: 'Esperando aprobación' },
];

export async function emitTimelineFlow(
  emit: SseEmitter,
  steps: Array<{ id: string; label: string }>,
  onStep: (stepId: string) => Promise<void>,
): Promise<void> {
  for (const step of steps) {
    const running: AgentTimelineStep = { id: step.id, label: step.label, status: 'running' };
    await emit({ event: 'agent_timeline_step', data: JSON.stringify(running) });
    await onStep(step.id);
    const done: AgentTimelineStep = { id: step.id, label: step.label, status: 'done' };
    await emit({ event: 'agent_timeline_step', data: JSON.stringify(done) });
  }
}

export async function emitPatchPlanFromWordContext(
  emit: SseEmitter,
  input: {
    instruction: string;
    wordContext?: WordDocumentContext;
    jurisdiction?: string;
  },
): Promise<void> {
  const plan = generateLegalPatchPlan({
    instruction: input.instruction,
    wordContext: input.wordContext,
    jurisdiction: input.jurisdiction,
  });

  verifyPatchBatch(plan.cards);

  for (const card of plan.cards) {
    await emit({ event: 'agent_patch_item', data: JSON.stringify(card) });
  }

  if (plan.summary) {
    await emit({
      event: 'agent_execution_summary',
      data: JSON.stringify(plan.summary),
    });
  }

  await emit({
    event: 'agent_patch_plan',
    data: JSON.stringify(plan),
  });
}

export { DEFAULT_STEPS };
