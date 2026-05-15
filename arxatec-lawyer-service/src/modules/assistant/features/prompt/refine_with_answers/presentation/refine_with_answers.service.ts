import { LLAMA_3_3_70B_VERSATILE } from '../../../../../../constants/llm';
import { getLlmClient } from '../../../../../../infrastructure/llm';
import { RefineWithAnswersLlmSchema } from '../domain/refine_with_answers.schema';
import type { RefineWithAnswersResponse } from '../domain/refine_with_answers.payload';

const SYSTEM_PROMPT = `Eres un asistente legal. El usuario envía una consulta breve ("query") y una lista de pares pregunta-respuesta: aclaraciones que el cliente ya contestó.
Tu tarea es redactar UNA sola consulta mejorada en español, clara y completa, que integre la consulta original con el contexto aportado por esas respuestas, lista para usarla en un asistente de IA jurídico (sin inventar hechos: solo organiza y enriquece con lo indicado).
Responde ÚNICAMENTE con un objeto JSON válido, sin markdown ni texto adicional, con esta forma exacta:
{"improved_query":"..."}`;

function buildHumanPrompt(
  query: string,
  questions: Array<{ question: string; answer: string }>,
): string {
  const lines = questions.map(
    (q, i) => `${i + 1}. Pregunta: ${q.question}\n   Respuesta del cliente: ${q.answer}`,
  );
  return [
    'Consulta original del usuario:',
    query,
    '',
    questions.length > 0 ? 'Preguntas aclaratorias y respuestas del cliente:' : 'No hay respuestas adicionales; mejora solo la redacción de la consulta original si aplica.',
    ...lines,
  ].join('\n');
}

function fallbackRefinedQuery(
  query: string,
  questions: Array<{ question: string; answer: string }>,
): string {
  if (questions.length === 0) {
    return query;
  }
  const block = questions
    .map((q) => `- ${q.question} ${q.answer}`)
    .join('\n');
  return `${query.trim()}\n\nContexto aportado por el cliente:\n${block}`;
}

function normalizeFromLlm(
  raw: string,
  fallback: string,
): RefineWithAnswersResponse {
  try {
    const parsedJson: unknown = JSON.parse(raw);
    const parsed = RefineWithAnswersLlmSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return { query: fallback };
    }
    const improved = parsed.data.improved_query.trim();
    if (improved.length === 0) {
      return { query: fallback };
    }
    return { query: improved };
  } catch {
    return { query: fallback };
  }
}

export async function refineWithAnswersPromptService(
  query: string,
  questions: Array<{ question: string; answer: string }>,
): Promise<RefineWithAnswersResponse> {
  const client = getLlmClient(LLAMA_3_3_70B_VERSATILE, 1200);
  const humanPrompt = buildHumanPrompt(query, questions);
  const fallback = fallbackRefinedQuery(query, questions);

  try {
    const raw = await client.generateJson(humanPrompt, SYSTEM_PROMPT);
    return normalizeFromLlm(raw, fallback);
  } catch {
    return { query: fallback };
  }
}
