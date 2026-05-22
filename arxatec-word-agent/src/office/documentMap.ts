/** Mapa de párrafos del documento Word para anclas de parches (rangeId = p-{index}). */

export type ParagraphAnchor = {
  rangeId: string;
  index: number;
  text: string;
  isHeading: boolean;
};

export async function indexDocumentParagraphs(): Promise<ParagraphAnchor[]> {
  const anchors: ParagraphAnchor[] = [];

  await Word.run(async (context) => {
    const paragraphs = context.document.body.paragraphs;
    paragraphs.load("items");
    await context.sync();

    const limit = Math.min(paragraphs.items.length, 300);
    for (let i = 0; i < limit; i++) {
      paragraphs.items[i].load(["text", "styleBuiltIn"]);
    }
    await context.sync();

    for (let i = 0; i < limit; i++) {
      const p = paragraphs.items[i];
      const text = (p.text ?? "").trim();
      if (!text) continue;
      const style = String(p.styleBuiltIn ?? "");
      anchors.push({
        rangeId: `p-${i}`,
        index: i,
        text,
        isHeading: /^Heading\d$/i.test(style) || (text.length < 90 && text === text.toUpperCase()),
      });
    }
  });

  return anchors;
}
