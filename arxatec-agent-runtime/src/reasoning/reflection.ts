import type { OpenAiClient } from '../openai/client';
import { REFLECTION_PROMPT } from '../prompts/templates';

export interface ReflectionResult {
  approved: boolean;
  feedback: string;
}

export async function reflectOnAnswer(
  openai: OpenAiClient,
  query: string,
  answer: string,
): Promise<ReflectionResult> {
  if (!openai.isConfigured) {
    return { approved: answer.trim().length > 20, feedback: 'Reflection skipped (no OpenAI key)' };
  }

  const response = await openai.chat([
    { role: 'system', content: REFLECTION_PROMPT },
    { role: 'user', content: `Consulta:\n${query}\n\nRespuesta:\n${answer}` },
  ]);

  try {
    const match = response.content.match(/\{[\s\S]*\}/);
    if (!match) return { approved: true, feedback: 'No structured reflection' };
    const parsed = JSON.parse(match[0]) as { approved?: boolean; feedback?: string };
    return {
      approved: parsed.approved !== false,
      feedback: parsed.feedback ?? '',
    };
  } catch {
    return { approved: true, feedback: response.content };
  }
}
