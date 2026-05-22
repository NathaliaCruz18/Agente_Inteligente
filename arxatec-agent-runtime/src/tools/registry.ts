import { ToolExecutionError } from '../shared';
import {
  contractRiskTool,
  documentUnderstandingTool,
  draftClauseTool,
  legalAnalyzeDocumentTool,
} from './legal-tools';
import type { ToolContext, ToolDefinition } from './types';

export class ToolRegistry {
  private readonly tools = new Map<string, ToolDefinition>();

  constructor() {
    this.register(legalAnalyzeDocumentTool as ToolDefinition);
    this.register(contractRiskTool as ToolDefinition);
    this.register(documentUnderstandingTool as ToolDefinition);
    this.register(draftClauseTool as ToolDefinition);
  }

  register(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
  }

  list(): Array<{ name: string; description: string }> {
    return Array.from(this.tools.values()).map((t) => ({ name: t.name, description: t.description }));
  }

  async invoke(name: string, rawInput: unknown, ctx: ToolContext): Promise<unknown> {
    const tool = this.tools.get(name);
    if (!tool) {
      throw new ToolExecutionError(name, 'Tool no registrada');
    }
    const parsed = tool.inputSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ToolExecutionError(name, parsed.error.message);
    }
    return tool.execute(parsed.data, ctx);
  }
}
