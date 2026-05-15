import { Groq } from 'groq-sdk';

export interface GroqConfig {
  apiKey?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  maxRetries?: number;
}

export interface GroqClient {
  // eslint-disable-next-line no-unused-vars
  generate: (humanPrompt: string, systemPrompt?: string) => Promise<string>;
  /** Completions con `response_format: json_object` (válido para la API compatible con OpenAI de Groq). */
  // eslint-disable-next-line no-unused-vars
  generateJson: (humanPrompt: string, systemPrompt?: string) => Promise<string>;
}

export const createGroqClient = (config: GroqConfig = {}): GroqClient => {
  const {
    apiKey,
    model: defaultModel = 'openai/gpt-oss-120b',
    temperature: defaultTemperature = 1.0,
    maxTokens: defaultMaxTokens = 300,
    maxRetries = 1,
  } = config;

  const groq = new Groq({
    apiKey,
    maxRetries,
  });

  const generate = async (humanPrompt: string, systemPrompt?: string): Promise<string> => {
    const messages: Array<{ role: 'system' | 'user'; content: string }> = [];

    if (systemPrompt) {
      messages.push({
        role: 'system',
        content: systemPrompt,
      });
    }

    messages.push({
      role: 'user',
      content: humanPrompt,
    });

    const chatCompletion = await groq.chat.completions.create({
      messages,
      model: defaultModel,
      temperature: defaultTemperature,
      max_completion_tokens: defaultMaxTokens,
      top_p: 1,
      stream: false,
    });

    const content = chatCompletion.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from Groq API');
    }

    return content;
  };

  const generateJson = async (humanPrompt: string, systemPrompt?: string): Promise<string> => {
    const messages: Array<{ role: 'system' | 'user'; content: string }> = [];

    if (systemPrompt) {
      messages.push({
        role: 'system',
        content: systemPrompt,
      });
    }

    messages.push({
      role: 'user',
      content: humanPrompt,
    });

    const chatCompletion = await groq.chat.completions.create({
      messages,
      model: defaultModel,
      temperature: defaultTemperature,
      max_completion_tokens: defaultMaxTokens,
      top_p: 1,
      stream: false,
      response_format: { type: 'json_object' },
    });

    const content = chatCompletion.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from Groq API');
    }

    return content;
  };

  return {
    generate,
    generateJson,
  };
};
