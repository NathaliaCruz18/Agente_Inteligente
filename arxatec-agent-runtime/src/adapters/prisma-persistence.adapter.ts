import type { PersistencePort, ExplainabilityBundle } from '../contracts';

/**
 * Tipos mínimos para integrar Prisma sin acoplar el paquete al schema generado.
 * lawyer-service instancia este adaptador con su PrismaClient.
 */
export interface PrismaLikeClient {
  assistant_messages: {
    create: (args: { data: Record<string, unknown> }) => Promise<{ id: string }>;
    count: (args: { where: Record<string, unknown> }) => Promise<number>;
  };
  assistant_conversations: {
    findFirst: (args: { where: Record<string, unknown> }) => Promise<{ id: string } | null>;
  };
  cases: {
    findFirst: (args: { where: Record<string, unknown> }) => Promise<Record<string, unknown> | null>;
  };
}

export function createPrismaPersistenceAdapter(client: PrismaLikeClient): PersistencePort {
  return {
    async saveUserMessage(input) {
      const row = await client.assistant_messages.create({
        data: {
          conversation_id: input.conversationId,
          role: input.role,
          content: input.content,
        },
      });
      return { messageId: row.id };
    },

    async saveAssistantMessage(input) {
      const row = await client.assistant_messages.create({
        data: {
          conversation_id: input.conversationId,
          role: 'assistant',
          content: input.content,
        },
      });
      return { messageId: row.id };
    },

    async getConversationMessageCount(_workspaceId, conversationId) {
      return client.assistant_messages.count({
        where: { conversation_id: conversationId },
      });
    },

    async loadCaseContext(_workspaceId, caseId) {
      const row = await client.cases.findFirst({ where: { public_id: caseId } });
      return row ?? null;
    },

    async recordAiUsage() {
      /* lawyer-service registra uso vía recordAiUsage existente */
    },

    async persistRunEnvelope() {
      /* extensible: tabla agent_runs en futuras migraciones */
    },

    async persistExplainability(_workspaceId, runId, bundle) {
      await Promise.resolve({ runId, bundle: bundle as ExplainabilityBundle });
    },
  };
}
