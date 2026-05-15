import type { WordDocumentContext } from "@arxatec/agent-runtime/contracts/word-context";

const MAX_BODY_CHARS = 24000;

function truncate(s: string, max: number): string {
  if (s.length <= max) return s;
  return `${s.slice(0, max)}\n…[truncado]`;
}

/**
 * Captura contexto mínimo del documento Word para adjuntar al mensaje al backend.
 * Requisitos: WordApi 1.3+ recomendado; falla de forma controlada si un subconjunto no está soportado.
 */
export async function captureWordDocumentContext(instruction: string): Promise<WordDocumentContext> {
  const base: WordDocumentContext = {
    version: "1",
    instruction,
  };

  try {
    await Word.run(async (context) => {
      const body = context.document.body;
      body.load("text");
      const selection = context.document.getSelection();
      selection.load("text");

      const paragraphs = body.paragraphs;
      paragraphs.load("items");
      await context.sync();

      const headingTexts: string[] = [];
      for (let i = 0; i < Math.min(paragraphs.items.length, 200); i++) {
        const p = paragraphs.items[i];
        p.load(["text", "styleBuiltIn"]);
      }
      await context.sync();

      for (let i = 0; i < Math.min(paragraphs.items.length, 200); i++) {
        const p = paragraphs.items[i];
        const style = p.styleBuiltIn;
        if (style && /^Heading\d$/i.test(String(style))) {
          const t = (p.text ?? "").trim();
          if (t) headingTexts.push(t);
        }
      }

      base.plainText = truncate(body.text ?? "", MAX_BODY_CHARS);
      base.selectionText = selection.text?.trim() ? selection.text : undefined;
      base.headings = headingTexts.length ? headingTexts : undefined;

      try {
        const ooxml = selection.getOoxml();
        await context.sync();
        base.ooxmlSnippet = truncate(ooxml.value ?? "", 8000);
      } catch {
        /* OOXML opcional */
      }

      try {
        const comments = body.getComments();
        comments.load("items");
        await context.sync();
        const out: WordDocumentContext["comments"] = [];
        for (let i = 0; i < Math.min(comments.items.length, 50); i++) {
          const c = comments.items[i];
          c.load(["authorName", "contentRange"]);
          await context.sync();
          c.contentRange.load("text");
          await context.sync();
          out.push({
            author: c.authorName,
            text: c.contentRange.text ?? "",
          });
        }
        if (out.length) base.comments = out;
      } catch {
        /* comentarios opcionales */
      }
    });
  } catch (e) {
    base.plainText =
      base.plainText ??
      `[No se pudo leer el documento: ${e instanceof Error ? e.message : String(e)}]`;
  }

  return base;
}
