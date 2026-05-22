import type { AgentTurnInput } from '../contracts';
import { ValidationError } from '../shared';

export interface PolicyDecision {
  allowed: boolean;
  jurisdiction?: string;
  requiresHumanApproval: boolean;
  reasons: string[];
}

export class PolicyEngine {
  evaluateTurn(input: AgentTurnInput): PolicyDecision {
    const reasons: string[] = [];
    if (input.message.length > 10000) {
      throw new ValidationError('El mensaje excede el límite permitido.');
    }
    if (/eliminar\s+todos\s+los\s+datos/i.test(input.message)) {
      return {
        allowed: false,
        requiresHumanApproval: true,
        reasons: ['Solicitud potencialmente destructiva'],
      };
    }
    const jurisdiction = detectJurisdiction(input.message);
    const requiresHumanApproval =
      /firmar|ejecutar\s+cambios|aplicar\s+parches/i.test(input.message) ||
      Boolean(input.wordContext?.trackedChanges?.length);
    if (requiresHumanApproval) {
      reasons.push('Requiere aprobación humana antes de aplicar cambios');
    }
    return {
      allowed: true,
      jurisdiction,
      requiresHumanApproval,
      reasons,
    };
  }
}

function detectJurisdiction(text: string): string | undefined {
  if (/perú|peruano|sunat/i.test(text)) return 'PE';
  if (/españa|español|boe/i.test(text)) return 'ES';
  if (/méxico|mexicano/i.test(text)) return 'MX';
  return undefined;
}
