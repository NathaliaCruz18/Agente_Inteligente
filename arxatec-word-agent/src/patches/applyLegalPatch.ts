import type { LegalPatchCard } from "../types/legalPatch";

/**
 * Aplica un parche aprobado en el documento Word real (Office.js).
 */
export async function applyLegalPatchToDocument(card: LegalPatchCard): Promise<void> {
  const index = card.paragraphIndex;
  if (index === undefined || index < 0) {
    throw new Error(`Parche ${card.id}: índice de párrafo inválido`);
  }

  await Word.run(async (context) => {
    const paragraphs = context.document.body.paragraphs;
    paragraphs.load("items");
    await context.sync();

    if (index >= paragraphs.items.length) {
      throw new Error(`Párrafo ${index} no existe en el documento`);
    }

    const paragraph = paragraphs.items[index];
    paragraph.load("text");
    await context.sync();

    if (card.kind === "delete") {
      paragraph.clear();
      await context.sync();
      return;
    }

    const newText = card.proposedText ?? "";
    if (card.kind === "replace" || card.kind === "modify" || card.kind === "insert") {
      const range = paragraph.getRange(Word.RangeLocation.content);
      range.insertText(newText, Word.InsertLocation.replace);
      await context.sync();
    }
  });
}

export async function applyAllAcceptedPatches(cards: LegalPatchCard[]): Promise<number> {
  const accepted = cards.filter((c) => c.status === "accepted");
  let applied = 0;
  for (const card of accepted) {
    try {
      await applyLegalPatchToDocument(card);
      applied += 1;
    } catch {
      /* continuar con siguientes parches */
    }
  }
  return applied;
}
