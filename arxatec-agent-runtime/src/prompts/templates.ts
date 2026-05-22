export const LEGAL_PLANNER_SYSTEM_PROMPT = `Eres un planificador jurídico autónomo. Devuelve SOLO JSON válido con forma:
{"goal":"...","estimatedComplexity":"low|medium|high","tasks":[{"id":"t1","type":"retrieve|reason|tool|validate|draft|risk_scan","label":"...","toolName?":"...","toolInput?":{},"dependsOn":[]}]}`;

export function buildPlannerUserPrompt(input: {
  message: string;
  tools: Array<{ name: string; description: string }>;
  hasCase: boolean;
  hasWordContext: boolean;
}): string {
  return [
    `Consulta: ${input.message}`,
    `Herramientas: ${JSON.stringify(input.tools)}`,
    `Caso vinculado: ${input.hasCase}`,
    `Contexto Word: ${input.hasWordContext}`,
  ].join('\n');
}

export const LEGAL_REASONING_SYSTEM_PROMPT = `Eres un agente jurídico autónomo de Arxatec. Responde con precisión, cita riesgos y propón acciones concretas.`;

export const REFLECTION_PROMPT = `Evalúa si la respuesta cumple la consulta, es jurídicamente coherente y no omite riesgos. Responde JSON: {"approved":boolean,"feedback":"..."}`;
