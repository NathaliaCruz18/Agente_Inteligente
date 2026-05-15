import { AI_PROVIDER, type AiProvider } from '../../types';

export const GPT_OSS_120B = 'openai/gpt-oss-120b';

export const GROQ_LLAMA_3_1_8B_INSTANT = 'llama-3.1-8b-instant';
export const GROQ_LLAMA_3_3_70B_VERSATILE = 'llama-3.3-70b-versatile';
export const GROQ_QWEN3_32B = 'qwen/qwen3-32b';
export const GROQ_LLAMA_4_SCOUT =
    'meta-llama/llama-4-scout-17b-16e-instruct';

export const WHISPER_LARGE_V3 = 'whisper-large-v3';

export const COHERE_EMBED_V4_0 = 'embed-v4.0';

export const ASSISTANT_DEFAULT_CHAT_PROVIDER: AiProvider = AI_PROVIDER.GROQ;
export const ASSISTANT_DEFAULT_CHAT_MODEL =
    GROQ_LLAMA_3_3_70B_VERSATILE;

export const ASSISTANT_DEFAULT_EMBEDDING_PROVIDER: AiProvider =
    AI_PROVIDER.COHERE;
export const ASSISTANT_DEFAULT_EMBEDDING_MODEL = COHERE_EMBED_V4_0;