import { ActorType } from '../user';

export interface AssistantMessage {
  id: string;
  content: string;
  role: ActorType;
  created_at: Date;
  case_id: string;
}

export const AI_PROVIDER = {
  GROQ: 'groq',
  OPENAI: 'openai',
  DEEPSEEK: 'deepseek',
  COHERE: 'cohere',
  VOYAGE: 'voyage',
  OTHER: 'other',
} as const;

export type AiProvider = (typeof AI_PROVIDER)[keyof typeof AI_PROVIDER];

export const AI_ACTION = {
  CHAT: 'chat',
  INGEST: 'ingest',
  ENTITIES: 'entities',
  TIMELINE: 'timeline',
  SUMMARY: 'summary',
  DRAFT: 'draft',
  SPEECH_TO_TEXT: 'speech_to_text',
  EMBEDDING: 'embedding',
  LEGAL_SEARCH: 'legal_search',
} as const;

export type AiAction = (typeof AI_ACTION)[keyof typeof AI_ACTION];