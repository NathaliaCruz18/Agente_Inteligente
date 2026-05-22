export interface ValidationResult {
  valid: boolean;
  issues: string[];
}

export function validateAgentAnswer(query: string, answer: string): ValidationResult {
  const issues: string[] = [];
  if (!answer.trim()) issues.push('Respuesta vacía');
  if (answer.length < 10) issues.push('Respuesta demasiado corta');
  if (query.length > 50 && answer.length < query.length * 0.05) {
    issues.push('Respuesta posiblemente incompleta');
  }
  return { valid: issues.length === 0, issues };
}
