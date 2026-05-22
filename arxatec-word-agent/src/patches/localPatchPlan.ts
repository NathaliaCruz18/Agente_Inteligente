import { generateLegalPatchPlan } from "../../../arxatec-agent-runtime/dist/patch-engine/patch-generator";

import type { ParagraphAnchor } from "../office/documentMap";
import type { LegalPatchCard } from "../types/legalPatch";

/** Genera plan de parches en cliente cuando el backend aún no emite agent_patch_item. */
export function buildLocalPatchPlan(
  instruction: string,
  anchors: ParagraphAnchor[],
  plainText?: string,
): { cards: LegalPatchCard[]; summary?: { changes?: string[]; sources?: string[]; pendingActions?: string[] } } {
  const plan = generateLegalPatchPlan({
    instruction,
    paragraphAnchors: anchors,
    wordContext: plainText
      ? { version: "1", instruction, plainText }
      : { version: "1", instruction },
  });

  return {
    cards: plan.cards.map((c) => ({ ...c, status: c.status ?? "pending" })),
    summary: plan.summary,
  };
}
