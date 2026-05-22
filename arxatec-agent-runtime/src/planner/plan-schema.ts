import { z } from 'zod';

export const PlanTaskSchema = z.object({
  id: z.string(),
  type: z.enum([
    'retrieve',
    'reason',
    'tool',
    'validate',
    'draft',
    'risk_scan',
    'await_approval',
  ]),
  label: z.string(),
  toolName: z.string().optional(),
  toolInput: z.record(z.unknown()).optional(),
  dependsOn: z.array(z.string()).default([]),
});

export const AgentPlanSchema = z.object({
  id: z.string(),
  goal: z.string(),
  tasks: z.array(PlanTaskSchema),
  estimatedComplexity: z.enum(['low', 'medium', 'high']),
});

export type AgentPlan = z.infer<typeof AgentPlanSchema>;
export type PlanTask = z.infer<typeof PlanTaskSchema>;
