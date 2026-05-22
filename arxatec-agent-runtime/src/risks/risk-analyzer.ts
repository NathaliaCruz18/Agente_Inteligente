import type { RiskItem } from '../contracts/agent-run';

export function analyzeTextRisks(text: string): RiskItem[] {
  const risks: RiskItem[] = [];
  if (/responsabilidad\s+ilimitada/i.test(text)) {
    risks.push({
      id: 'risk-unlimited-liability',
      severity: 'high',
      summary: 'Posible responsabilidad ilimitada',
      legalBasis: 'Revisar cláusula de limitación de responsabilidad',
    });
  }
  if (/jurisdicción|foro/i.test(text)) {
    risks.push({
      id: 'risk-jurisdiction',
      severity: 'medium',
      summary: 'Cláusula de jurisdicción o foro competente',
    });
  }
  return risks;
}
