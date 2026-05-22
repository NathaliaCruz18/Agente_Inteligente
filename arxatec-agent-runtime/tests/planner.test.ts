import { describe, expect, it } from 'vitest';

import { PlannerEngine } from '../src/planner/planner-engine';
import { ToolRegistry } from '../src/tools/registry';
import { OpenAiClient } from '../src/openai/client';
import { loadRuntimeEnv } from '../src/config/env';

describe('PlannerEngine', () => {
  it('crea plan heurístico sin OpenAI', async () => {
    const env = loadRuntimeEnv({ NODE_ENV: 'test', OPENAI_API_KEY: '' });
    const planner = new PlannerEngine(new OpenAiClient(env), new ToolRegistry());
    const plan = await planner.createPlan({
      message: 'Revisa cláusulas de confidencialidad',
      hasCase: true,
      hasWordContext: true,
    });
    expect(plan.tasks.length).toBeGreaterThan(0);
    expect(plan.goal).toContain('confidencialidad');
  });
});
