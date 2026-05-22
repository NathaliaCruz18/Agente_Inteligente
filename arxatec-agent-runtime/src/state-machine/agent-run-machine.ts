import type { AgentRunState } from '../contracts';

const TRANSITIONS: Record<AgentRunState, AgentRunState[]> = {
  received: ['planning', 'failed', 'cancelled'],
  planning: ['retrieving', 'failed', 'cancelled'],
  retrieving: ['reasoning', 'failed', 'cancelled'],
  reasoning: ['awaiting_human', 'applying', 'completed', 'failed', 'cancelled'],
  awaiting_human: ['applying', 'completed', 'cancelled', 'failed'],
  applying: ['completed', 'failed', 'cancelled'],
  completed: [],
  failed: [],
  cancelled: [],
};

export class AgentRunStateMachine {
  private state: AgentRunState = 'received';

  get current(): AgentRunState {
    return this.state;
  }

  transition(next: AgentRunState): AgentRunState {
    const allowed = TRANSITIONS[this.state];
    if (!allowed.includes(next)) {
      throw new Error(`Transición inválida: ${this.state} → ${next}`);
    }
    this.state = next;
    return this.state;
  }

  canTransition(next: AgentRunState): boolean {
    return TRANSITIONS[this.state].includes(next);
  }
}
