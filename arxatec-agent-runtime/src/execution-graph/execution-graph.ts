import type { AgentPlan, PlanTask } from '../planner/plan-schema';

export type GraphNodeStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface GraphNode {
  task: PlanTask;
  status: GraphNodeStatus;
  result?: unknown;
  error?: string;
}

export class ExecutionGraph {
  private readonly nodes: Map<string, GraphNode>;

  constructor(plan: AgentPlan) {
    this.nodes = new Map(plan.tasks.map((t) => [t.id, { task: t, status: 'pending' }]));
  }

  getReadyNodes(): GraphNode[] {
    return Array.from(this.nodes.values()).filter((node) => {
      if (node.status !== 'pending') return false;
      return node.task.dependsOn.every((dep) => this.nodes.get(dep)?.status === 'completed');
    });
  }

  markRunning(id: string): void {
    const node = this.nodes.get(id);
    if (node) node.status = 'running';
  }

  markCompleted(id: string, result?: unknown): void {
    const node = this.nodes.get(id);
    if (node) {
      node.status = 'completed';
      node.result = result;
    }
  }

  markFailed(id: string, error: string): void {
    const node = this.nodes.get(id);
    if (node) {
      node.status = 'failed';
      node.error = error;
    }
  }

  isComplete(): boolean {
    return Array.from(this.nodes.values()).every(
      (n) => n.status === 'completed' || n.status === 'failed',
    );
  }

  toDecisionGraphJson(): string {
    return JSON.stringify({
      nodes: Array.from(this.nodes.values()).map((n) => ({
        id: n.task.id,
        type: n.task.type,
        label: n.task.label,
        status: n.status,
        error: n.error,
      })),
    });
  }
}
