import type { AssistantPort } from '../contracts';

export class IngestionPipeline {
  constructor(private readonly assistant: AssistantPort) {}

  async ingestConversationMessage(input: {
    workspaceId: string;
    conversationId: string;
    messageId: string;
    content: string;
  }): Promise<void> {
    await this.assistant.ingestMessage(input);
  }
}
