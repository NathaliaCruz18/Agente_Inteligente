import type { AssistantPort, LawyerServicePort, PersistencePort } from '../contracts';
import type { RuntimeConfig } from '../config';
import { EventBus } from '../events';
import { InMemoryMetrics, createLogger, type Logger } from '../telemetry';
import { InMemoryJobQueue } from '../queue/in-memory-queue';
import type { JobQueue } from '../queue/job-queue';
import { EpisodicMemoryStore } from '../memory/episodic-memory';
import { VectorMemoryStore } from '../memory/vector-memory';
import { LegalMemoryService } from '../legal-memory/legal-memory-service';
import { ToolRegistry } from '../tools/registry';
import { PlannerEngine } from '../planner/planner-engine';
import { ReasoningLoop } from '../reasoning/reasoning-loop';
import { PolicyEngine } from '../policies/policy-engine';
import { AgentRunStateMachine } from '../state-machine/agent-run-machine';
import { WorkflowRegistry } from '../workflows/registry';
import { MultiAgentOrchestrator } from '../agents/multi-agent-orchestrator';
import { AgentOrchestrator } from '../orchestration/agent-orchestrator';
import { AuditLogger } from '../audit/audit-logger';
import { OpenAiClient } from '../openai/client';
import { EmbeddingService } from '../embeddings/embedding-service';
import { LegalRetrievalPipeline } from '../retrieval/legal-retrieval-pipeline';
import { SemanticSearchService } from '../semantic-search/semantic-search-service';

export interface RuntimeDependencies {
  config: RuntimeConfig;
  logger: Logger;
  metrics: InMemoryMetrics;
  eventBus: EventBus;
  queue: JobQueue;
  lawyerService: LawyerServicePort;
  assistant: AssistantPort;
  persistence?: PersistencePort;
  episodicMemory: EpisodicMemoryStore;
  vectorMemory: VectorMemoryStore;
  legalMemory: LegalMemoryService;
  tools: ToolRegistry;
  planner: PlannerEngine;
  reasoning: ReasoningLoop;
  policies: PolicyEngine;
  stateMachine: AgentRunStateMachine;
  workflows: WorkflowRegistry;
  multiAgent: MultiAgentOrchestrator;
  orchestrator: AgentOrchestrator;
  audit: AuditLogger;
  openai: OpenAiClient;
  embeddings: EmbeddingService;
  retrieval: LegalRetrievalPipeline;
  semanticSearch: SemanticSearchService;
}

export function buildRuntimeContainer(deps: {
  config: RuntimeConfig;
  lawyerService: LawyerServicePort;
  assistant: AssistantPort;
  persistence?: PersistencePort;
}): RuntimeDependencies {
  const logger = createLogger('agent-runtime', deps.config.env.RUNTIME_LOG_LEVEL);
  const metrics = new InMemoryMetrics();
  const eventBus = new EventBus();
  const queue = new InMemoryJobQueue(deps.config.env.RUNTIME_QUEUE_CONCURRENCY);
  const episodicMemory = new EpisodicMemoryStore();
  const vectorMemory = new VectorMemoryStore(deps.config.env.RUNTIME_VECTOR_MEMORY_DIM);
  const openai = new OpenAiClient(deps.config.env);
  const embeddings = new EmbeddingService(openai);
  const legalMemory = new LegalMemoryService(episodicMemory, vectorMemory, embeddings);
  const tools = new ToolRegistry();
  const planner = new PlannerEngine(openai, tools);
  const policies = new PolicyEngine();
  const stateMachine = new AgentRunStateMachine();
  const retrieval = new LegalRetrievalPipeline(deps.assistant, legalMemory);
  const semanticSearch = new SemanticSearchService(vectorMemory, embeddings);
  const reasoning = new ReasoningLoop({
    openai,
    tools,
    retrieval,
    maxIterations: deps.config.env.RUNTIME_MAX_REASONING_ITERATIONS,
    reflectionEnabled: deps.config.env.RUNTIME_REFLECTION_ENABLED,
  });
  const workflows = new WorkflowRegistry(tools, planner);
  const multiAgent = new MultiAgentOrchestrator(reasoning, tools);
  const audit = new AuditLogger(deps.lawyerService, eventBus);
  const orchestrator = new AgentOrchestrator({
    config: deps.config,
    logger,
    metrics,
    eventBus,
    lawyerService: deps.lawyerService,
    assistant: deps.assistant,
    persistence: deps.persistence,
    planner,
    reasoning,
    policies,
    workflows,
    multiAgent,
    retrieval,
    audit,
    legalMemory,
    tools,
  });

  return {
    config: deps.config,
    logger,
    metrics,
    eventBus,
    queue,
    lawyerService: deps.lawyerService,
    assistant: deps.assistant,
    persistence: deps.persistence,
    episodicMemory,
    vectorMemory,
    legalMemory,
    tools,
    planner,
    reasoning,
    policies,
    stateMachine,
    workflows,
    multiAgent,
    orchestrator,
    audit,
    openai,
    embeddings,
    retrieval,
    semanticSearch,
  };
}
