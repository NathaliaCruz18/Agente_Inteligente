/** Alineado con @arxatec/agent-runtime LegalPatchCard */

export type PatchCitation = {
  label: string;
  ref?: string;
  type?: "normative" | "jurisprudence" | "doctrine" | "case" | "template";
};

export type LegalPatchCard = {
  id: string;
  title: string;
  kind: "insert" | "delete" | "replace" | "modify";
  rangeId: string;
  paragraphIndex?: number;
  originalText?: string;
  proposedText?: string;
  legalBasis?: string;
  citations?: PatchCitation[];
  reasoning?: string;
  status: "pending" | "accepted" | "rejected";
};

export type AgentTimelineStep = {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "waiting" | "error";
  detail?: string;
};

export type ExecutionSummary = {
  changes?: string[];
  sources?: string[];
  pendingActions?: string[];
};

export type ChatFeedItem =
  | { type: "user"; id: string; text: string }
  | { type: "assistant"; id: string; text: string }
  | { type: "timeline"; id: string; step: AgentTimelineStep }
  | { type: "patch"; id: string; card: LegalPatchCard }
  | { type: "summary"; id: string; summary: ExecutionSummary };
