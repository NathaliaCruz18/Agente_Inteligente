import type { ReasoningLoop, ReasoningLoopInput, ReasoningLoopResult } from '../reasoning/reasoning-loop';
import type { ToolRegistry } from '../tools/registry';

export type AgentRole = 'researcher' | 'risk_analyst' | 'drafter' | 'supervisor';

export class MultiAgentOrchestrator {
  constructor(
    private readonly reasoning: ReasoningLoop,
    private readonly tools: ToolRegistry,
  ) {}

  async runCoordinated(input: ReasoningLoopInput): Promise<ReasoningLoopResult> {
    const researcher = await this.reasoning.run({
      ...input,
      plan: {
        ...input.plan,
        goal: `[Researcher] ${input.plan.goal}`,
        tasks: input.plan.tasks.filter((t) => t.type === 'retrieve' || t.type === 'reason'),
      },
    });

    if (input.plan.tasks.some((t) => t.toolName === 'contract_risk_scan')) {
      await this.tools.invoke(
        'contract_risk_scan',
        { text: input.message },
        {
          workspaceId: input.workspaceId,
          runId: input.runId,
          userId: input.userId,
          conversationId: input.conversationId,
          caseId: input.caseId,
        },
      );
    }

    return researcher;
  }
}
