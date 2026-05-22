import type { PlannerEngine } from '../planner/planner-engine';
import type { ToolRegistry } from '../tools/registry';

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
}

export class WorkflowRegistry {
  private readonly workflows: WorkflowDefinition[];

  constructor(_tools: ToolRegistry, _planner: PlannerEngine) {
    this.workflows = [
      {
        id: 'contract-review',
        name: 'Revisión contractual',
        description: 'Análisis de riesgos y recomendaciones sobre contratos.',
      },
      {
        id: 'legal-research',
        name: 'Investigación jurídica',
        description: 'Recuperación de normativa y síntesis con referencias.',
      },
      {
        id: 'document-draft',
        name: 'Borrador jurídico',
        description: 'Redacción asistida de cláusulas y secciones.',
      },
    ];
  }

  list(): WorkflowDefinition[] {
    return this.workflows;
  }

  get(id: string): WorkflowDefinition | undefined {
    return this.workflows.find((w) => w.id === id);
  }
}
