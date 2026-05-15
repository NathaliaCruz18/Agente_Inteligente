import { ai_action, ai_provider } from '../../../generated/client';
import { AI_ACTION, AI_PROVIDER, type AiAction, type AiProvider } from '../../../types';

const AI_ACTION_TO_PRISMA = {
    [AI_ACTION.CHAT]: ai_action.chat,
    [AI_ACTION.INGEST]: ai_action.ingest,
    [AI_ACTION.ENTITIES]: ai_action.entities,
    [AI_ACTION.TIMELINE]: ai_action.timeline,
    [AI_ACTION.SUMMARY]: ai_action.summary,
    [AI_ACTION.DRAFT]: ai_action.draft,
    [AI_ACTION.SPEECH_TO_TEXT]: ai_action.speech_to_text,
    [AI_ACTION.EMBEDDING]: ai_action.embedding,
    [AI_ACTION.LEGAL_SEARCH]: ai_action.legal_search,
} as const satisfies Record<AiAction, ai_action>;

const AI_PROVIDER_TO_PRISMA = {
    [AI_PROVIDER.GROQ]: ai_provider.groq,
    [AI_PROVIDER.OPENAI]: ai_provider.openai,
    [AI_PROVIDER.DEEPSEEK]: ai_provider.deepseek,
    [AI_PROVIDER.COHERE]: ai_provider.cohere,
    [AI_PROVIDER.VOYAGE]: ai_provider.voyage,
    [AI_PROVIDER.OTHER]: ai_provider.other,
} as const satisfies Record<AiProvider, ai_provider>;

const PRISMA_TO_AI_ACTION = {
    [ai_action.chat]: AI_ACTION.CHAT,
    [ai_action.ingest]: AI_ACTION.INGEST,
    [ai_action.entities]: AI_ACTION.ENTITIES,
    [ai_action.timeline]: AI_ACTION.TIMELINE,
    [ai_action.summary]: AI_ACTION.SUMMARY,
    [ai_action.draft]: AI_ACTION.DRAFT,
    [ai_action.speech_to_text]: AI_ACTION.SPEECH_TO_TEXT,
    [ai_action.embedding]: AI_ACTION.EMBEDDING,
    [ai_action.legal_search]: AI_ACTION.LEGAL_SEARCH,
} as const satisfies Record<ai_action, AiAction>;

const PRISMA_TO_AI_PROVIDER = {
    [ai_provider.groq]: AI_PROVIDER.GROQ,
    [ai_provider.openai]: AI_PROVIDER.OPENAI,
    [ai_provider.deepseek]: AI_PROVIDER.DEEPSEEK,
    [ai_provider.cohere]: AI_PROVIDER.COHERE,
    [ai_provider.voyage]: AI_PROVIDER.VOYAGE,
    [ai_provider.other]: AI_PROVIDER.OTHER,
} as const satisfies Record<ai_provider, AiProvider>;

export const toPrismaAiAction = (value: AiAction): ai_action =>
    AI_ACTION_TO_PRISMA[value];

export const fromPrismaAiAction = (value: ai_action): AiAction =>
    PRISMA_TO_AI_ACTION[value];

export const toPrismaAiProvider = (value: AiProvider): ai_provider =>
    AI_PROVIDER_TO_PRISMA[value];

export const fromPrismaAiProvider = (value: ai_provider): AiProvider =>
    PRISMA_TO_AI_PROVIDER[value];