import { LLAMA_3_3_70B_VERSATILE } from '../../../../../../constants/llm';
import { getLlmClient } from '../../../../../../infrastructure/llm';
import { ImprovePromptLlmSchema } from '../domain/improve.schema';
import type { ImprovePromptResponse } from '../domain/improve.payload';

const SYSTEM_PROMPT = `Eres un asistente legal. El usuario enviará una consulta breve para un asistente de IA.
Genera exactamente 3 preguntas cortas en español que el usuario podría responder para aclarar y mejorar su consulta (ámbito jurídico, hechos, plazos, jurisdicción, tipo de procedimiento, etc.).
Para cada pregunta, incluye exactamente 3 respuestas sugeridas en español: frases breves que el usuario podría elegir o adaptar como respuesta a esa pregunta (tono neutral, sin números al inicio).
Responde ÚNICAMENTE con un objeto JSON válido, sin markdown ni texto adicional, con esta forma exacta:
{"items":[{"question":"...","answers":["...","...","..."]},{"question":"...","answers":["...","...","..."]},{"question":"...","answers":["...","...","..."]}]}
Cada "question" debe ser una sola frase, sin numeración al inicio.`;

const FALLBACK_ANSWERS = [
  [
    'España (indicando comunidad autónoma si aplica)',
    'Otro país de la UE o fuera de la UE',
    'Aún no lo tengo claro; busco criterios generales',
  ],
  [
    'Un resumen de los hechos y fechas relevantes',
    'Qué documentos o avisos ya he recibido',
    'Qué resultado concreto quiero (reclamar, rescindir, orientación, etc.)',
  ],
  [
    'Solo información jurídica general sobre el tema',
    'Pasos para iniciar un procedimiento o reclamación',
    'Revisión o redacción de un texto (contrato, carta, recurso)',
  ],
] as const;

function fallbackItems(): ImprovePromptResponse {
  const questions = [
    '¿En qué país o jurisdicción aplica tu consulta?',
    '¿Qué hechos concretos o situación quieres resolver o entender?',
    '¿Buscas orientación general o pasos para un procedimiento concreto?',
  ] as const;
  return {
    items: questions.map((question, i) => ({
      question,
      answers: [...FALLBACK_ANSWERS[i]],
    })),
  };
}

function normalizeAnswers(raw: string[] | undefined, index: number): [string, string, string] {
  const [fa, fb, fc] = FALLBACK_ANSWERS[Math.min(index, 2)];
  const cleaned = (raw ?? [])
    .map((a) => a.trim())
    .filter((a) => a.length > 0);
  return [cleaned[0] ?? fa, cleaned[1] ?? fb, cleaned[2] ?? fc];
}

function normalizeFromLlm(raw: string): ImprovePromptResponse {
  try {
    const parsedJson: unknown = JSON.parse(raw);
    const parsed = ImprovePromptLlmSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return fallbackItems();
    }

    const cleanedItems = parsed.data.items
      .map((item) => ({
        question: item.question.trim(),
        answers: item.answers,
      }))
      .filter((item) => item.question.length > 0);

    if (cleanedItems.length < 3) {
      const fb = fallbackItems();
      const merged: ImprovePromptResponse['items'] = [];
      for (let i = 0; i < 3; i++) {
        const row = cleanedItems[i];
        merged.push({
          question: row?.question ?? fb.items[i].question,
          answers: normalizeAnswers(row?.answers, i),
        });
      }
      return { items: merged };
    }

    return {
      items: [0, 1, 2].map((i) => ({
        question: cleanedItems[i].question,
        answers: normalizeAnswers(cleanedItems[i].answers, i),
      })),
    };
  } catch {
    return fallbackItems();
  }
}

export async function improvePromptService(query: string): Promise<ImprovePromptResponse> {
  const client = getLlmClient(LLAMA_3_3_70B_VERSATILE, 600);
  const humanPrompt = `Consulta del usuario:\n${query}`;

  try {
    const raw = await client.generateJson(humanPrompt, SYSTEM_PROMPT);
    return normalizeFromLlm(raw);
  } catch {
    return fallbackItems();
  }
}
