import { z } from 'zod';

import type { ToolDefinition } from './types';

const analyzeInputSchema = z.object({ text: z.string().min(1), focus: z.string().optional() });

export const legalAnalyzeDocumentTool: ToolDefinition<z.infer<typeof analyzeInputSchema>> = {
  name: 'legal_analyze_document',
  description: 'Analiza un texto legal y devuelve hallazgos estructurados.',
  inputSchema: analyzeInputSchema,
  execute: async (input, ctx) => ({
    workspaceId: ctx.workspaceId,
    runId: ctx.runId,
    findings: [
      {
        id: 'finding-1',
        type: 'clause_review',
        summary: `Análisis preliminar (${input.focus ?? 'general'}) sobre ${input.text.length} caracteres.`,
        severity: 'medium',
      },
    ],
  }),
};

const riskInputSchema = z.object({ text: z.string().min(1) });

export const contractRiskTool: ToolDefinition<z.infer<typeof riskInputSchema>> = {
  name: 'contract_risk_scan',
  description: 'Evalúa riesgos contractuales en un documento.',
  inputSchema: riskInputSchema,
  execute: async (input) => {
    const risks = [];
    if (/indemniz/i.test(input.text)) {
      risks.push({ id: 'risk-indemnity', severity: 'high', summary: 'Cláusula de indemnización detectada.' });
    }
    if (/confidencial/i.test(input.text)) {
      risks.push({ id: 'risk-confidentiality', severity: 'medium', summary: 'Obligación de confidencialidad presente.' });
    }
    if (risks.length === 0) {
      risks.push({ id: 'risk-none', severity: 'low', summary: 'No se detectaron patrones de riesgo crítico.' });
    }
    return { risks };
  },
};

const docInputSchema = z.object({ text: z.string(), headings: z.array(z.string()).optional() });

export const documentUnderstandingTool: ToolDefinition<z.infer<typeof docInputSchema>> = {
  name: 'document_understanding',
  description: 'Resume estructura y entidades de un documento.',
  inputSchema: docInputSchema,
  execute: async (input) => ({
    summary: input.text.slice(0, 400),
    headings: input.headings ?? [],
    entities: extractEntities(input.text),
  }),
};

const draftInputSchema = z.object({
  instruction: z.string(),
  jurisdiction: z.string().optional(),
});

export const draftClauseTool: ToolDefinition<z.infer<typeof draftInputSchema>> = {
  name: 'draft_clause',
  description: 'Redacta una cláusula jurídica según instrucción.',
  inputSchema: draftInputSchema,
  execute: async (input) => ({
    clause: `Cláusula propuesta (${input.jurisdiction ?? 'general'}): ${input.instruction}`,
  }),
};

function extractEntities(text: string): string[] {
  const matches = text.match(/\b[A-Z][A-Z0-9]{2,}\b/g) ?? [];
  return [...new Set(matches)].slice(0, 10);
}
