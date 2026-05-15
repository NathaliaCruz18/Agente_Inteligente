import { Router } from 'express';
import {
  createAssistantRouter,
  getListAssistantRouter,
  speechToTextAssistantRouter,
} from './features/messages';
import {
  createConversationRouter,
  ensureFolderConversationRouter,
  updateConversationRouter,
  getListConversationRouter,
  getConversationRouter,
  deleteConversationRouter,
  updateTitleConversationRouter,
  searchConversationRouter,
} from './features/conversations';
import { improvePromptRouter, refineWithAnswersPromptRouter } from './features/prompt';
import { editorAiRouter } from './features/editor_ai/presentation/editor_ai.routes';
import { creditsRouter } from './features/credits';

export const assistantRouter = Router();

// Messages
assistantRouter.use('/:workspace_id/assistant/messages', createAssistantRouter);
assistantRouter.use('/:workspace_id/assistant/messages', getListAssistantRouter);
assistantRouter.use('/:workspace_id/assistant/messages', speechToTextAssistantRouter);

// Conversations
assistantRouter.use('/:workspace_id/assistant/conversations', createConversationRouter);
assistantRouter.use('/:workspace_id/assistant/conversations', ensureFolderConversationRouter);
assistantRouter.use('/:workspace_id/assistant/conversations', updateConversationRouter);
assistantRouter.use('/:workspace_id/assistant/conversations', updateTitleConversationRouter);
assistantRouter.use('/:workspace_id/assistant/conversations', getListConversationRouter);
assistantRouter.use('/:workspace_id/assistant/conversations', getConversationRouter);
assistantRouter.use('/:workspace_id/assistant/conversations', deleteConversationRouter);
assistantRouter.use('/:workspace_id/assistant/conversations', searchConversationRouter);

// Prompt
assistantRouter.use('/:workspace_id/assistant/prompt', improvePromptRouter);
assistantRouter.use('/:workspace_id/assistant/prompt', refineWithAnswersPromptRouter);

// Editor AI
assistantRouter.use('/:workspace_id/assistant/editor-command', editorAiRouter);

// Credits
assistantRouter.use('/:workspace_id/assistant/credits', creditsRouter);
