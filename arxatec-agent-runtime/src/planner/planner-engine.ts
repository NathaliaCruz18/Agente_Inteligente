import type { OpenAiClient } from '../openai/client';
import type { ToolRegistry } from '../tools/registry';
import { createStepId } from '../shared';
import { LEGAL_PLANNER_SYSTEM_PROMPT, buildPlannerUserPrompt } from '../prompts/templates';
import { AgentPlanSchema, type AgentPlan } from './plan-schema';

export class PlannerEngine {
  constructor(
    private readonly openai: OpenAiClient,
    private readonly tools: ToolRegistry,
  ) {}

  async createPlan(input: {
    message: string;
    hasCase: boolean;
    hasWordContext: boolean;
    workflowId?: string;
  }): Promise<AgentPlan> {
    if (input.workflowId === 'contract-review') {
      return this.contractReviewPlan(input.message);
    }
    if (input.workflowId === 'legal-research') {
      return this.legalResearchPlan(input.message);
    }

    if (this.openai.isConfigured) {
      const response = await this.openai.chat([
        { role: 'system', content: LEGAL_PLANNER_SYSTEM_PROMPT },
        {
          role: 'user',
          content: buildPlannerUserPrompt({
            message: input.message,
            tools: this.tools.list(),
            hasCase: input.hasCase,
            hasWordContext: input.hasWordContext,
          }),
        },
      ]);

      const parsed = this.tryParsePlan(response.content);
      if (parsed) return parsed;
    }

    return this.heuristicPlan(input.message, input.hasCase, input.hasWordContext);
  }

  private tryParsePlan(content: string): AgentPlan | null {
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return null;
      const raw = JSON.parse(jsonMatch[0]) as unknown;
      const withId = {
        ...(typeof raw === 'object' && raw !== null ? raw : {}),
        id: createStepId('plan'),
      };
      return AgentPlanSchema.parse(withId);
    } catch {
      return null;
    }
  }

  private heuristicPlan(message: string, hasCase: boolean, hasWordContext: boolean): AgentPlan {
    const tasks = [
      {
        id: createStepId('task'),
        type: 'retrieve' as const,
        label: 'Recuperar contexto legal y de caso',
        dependsOn: [],
      },
      {
        id: createStepId('task'),
        type: 'tool' as const,
        label: 'Análisis de riesgos contractuales',
        toolName: 'contract_risk_scan',
        toolInput: { text: message },
        dependsOn: [],
      },
      {
        id: createStepId('task'),
        type: 'reason' as const,
        label: 'Razonamiento jurídico y respuesta',
        dependsOn: [],
      },
      {
        id: createStepId('task'),
        type: 'validate' as const,
        label: 'Validar coherencia de la respuesta',
        dependsOn: [],
      },
    ];

    if (hasWordContext) {
      tasks.unshift({
        id: createStepId('task'),
        type: 'tool',
        label: 'Comprensión del documento Word',
        toolName: 'document_understanding',
        toolInput: { text: message },
        dependsOn: [],
      });
    }

    if (!hasCase) {
      tasks[0].label = 'Recuperar corpus legal';
    }

    return {
      id: createStepId('plan'),
      goal: message.slice(0, 200),
      tasks,
      estimatedComplexity: message.length > 500 ? 'high' : 'medium',
    };
  }

  private contractReviewPlan(message: string): AgentPlan {
    return {
      id: createStepId('plan'),
      goal: 'Revisión contractual autónoma',
      estimatedComplexity: 'high',
      tasks: [
        {
          id: createStepId('task'),
          type: 'tool',
          label: 'Entender documento',
          toolName: 'document_understanding',
          toolInput: { text: message },
          dependsOn: [],
        },
        {
          id: createStepId('task'),
          type: 'tool',
          label: 'Escanear riesgos',
          toolName: 'contract_risk_scan',
          toolInput: { text: message },
          dependsOn: [],
        },
        {
          id: createStepId('task'),
          type: 'reason',
          label: 'Informe de revisión',
          dependsOn: [],
        },
        {
          id: createStepId('task'),
          type: 'validate',
          label: 'Validación final',
          dependsOn: [],
        },
      ],
    };
  }

  private legalResearchPlan(_message: string): AgentPlan {
    return {
      id: createStepId('plan'),
      goal: 'Investigación jurídica',
      estimatedComplexity: 'medium',
      tasks: [
        {
          id: createStepId('task'),
          type: 'retrieve',
          label: 'Recuperar referencias legales',
          dependsOn: [],
        },
        {
          id: createStepId('task'),
          type: 'reason',
          label: 'Sintetizar respuesta con citas',
          dependsOn: [],
        },
      ],
    };
  }
}

// satisfy zod record in planner if needed - PlanTaskSchema uses z.record
