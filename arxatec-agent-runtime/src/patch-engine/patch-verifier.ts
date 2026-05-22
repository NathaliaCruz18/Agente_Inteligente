import type { LegalPatchCard } from '../contracts/legal-patch-ui';

export interface PatchVerificationResult {
  valid: boolean;
  issues: string[];
}

export function verifyPatchCard(card: LegalPatchCard): PatchVerificationResult {
  const issues: string[] = [];

  if (card.kind === 'delete' && !card.originalText?.trim()) {
    issues.push('Eliminación sin texto original');
  }
  if ((card.kind === 'replace' || card.kind === 'insert' || card.kind === 'modify') && !card.proposedText) {
    issues.push('Falta texto propuesto');
  }
  if (!card.rangeId) {
    issues.push('Falta ancla de rango');
  }

  return { valid: issues.length === 0, issues };
}

export function verifyPatchBatch(cards: LegalPatchCard[]): PatchVerificationResult {
  const allIssues = cards.flatMap((c) => verifyPatchCard(c).issues);
  return { valid: allIssues.length === 0, issues: allIssues };
}
