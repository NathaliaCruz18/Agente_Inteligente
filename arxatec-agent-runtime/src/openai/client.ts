import type { RuntimeEnv } from '../config';
import { AgentRuntimeError } from '../shared';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionResult {
  content: string;
  usage?: { inputTokens: number; outputTokens: number };
}

export class OpenAiClient {
  private readonly apiKey: string | undefined;
  private readonly baseUrl: string;
  private readonly chatModel: string;
  private readonly embeddingModel: string;

  constructor(env: RuntimeEnv) {
    this.apiKey = env.OPENAI_API_KEY;
    this.baseUrl = env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1';
    this.chatModel = env.OPENAI_CHAT_MODEL;
    this.embeddingModel = env.OPENAI_EMBEDDING_MODEL;
  }

  get isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  async chat(messages: ChatMessage[], options?: { temperature?: number }): Promise<ChatCompletionResult> {
    if (!this.apiKey) {
      return {
        content: messages[messages.length - 1]?.content ?? '',
        usage: { inputTokens: 0, outputTokens: 0 },
      };
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.chatModel,
        messages,
        temperature: options?.temperature ?? 0.2,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new AgentRuntimeError('OPENAI_CHAT_FAILED', text, response.status);
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    return {
      content: json.choices?.[0]?.message?.content ?? '',
      usage: {
        inputTokens: json.usage?.prompt_tokens ?? 0,
        outputTokens: json.usage?.completion_tokens ?? 0,
      },
    };
  }

  async embed(texts: string[]): Promise<number[][]> {
    if (!this.apiKey || texts.length === 0) {
      return texts.map(() => Array(8).fill(0));
    }

    const response = await fetch(`${this.baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.embeddingModel,
        input: texts,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new AgentRuntimeError('OPENAI_EMBED_FAILED', body, response.status);
    }

    const json = (await response.json()) as {
      data?: Array<{ embedding: number[] }>;
    };
    return (json.data ?? []).map((d) => d.embedding);
  }
}
