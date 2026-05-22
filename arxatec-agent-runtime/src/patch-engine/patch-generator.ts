import type { WordDocumentContext } from '../contracts';
import type { LegalPatchCard, LegalPatchPlan } from '../contracts/legal-patch-ui';
import { createStepId } from '../shared';

export interface ParagraphAnchor {
  rangeId: string;
  index: number;
  text: string;
  isHeading?: boolean;
}

/** Genera parches visuales a partir del documento Word y la instrucción del abogado. */
export function generateLegalPatchPlan(input: {
  instruction: string;
  wordContext?: WordDocumentContext;
  paragraphAnchors?: ParagraphAnchor[];
  jurisdiction?: string;
}): LegalPatchPlan {
  const cards: LegalPatchCard[] = [];
  const anchors = input.paragraphAnchors ?? paragraphsFromPlainText(input.wordContext?.plainText ?? '');
  const jurisdiction = input.jurisdiction ?? detectJurisdictionFromInstruction(input.instruction);

  for (const anchor of anchors) {
    const proposals = proposePatchesForParagraph(anchor, input.instruction, jurisdiction);
    cards.push(...proposals);
  }

  const summary = buildExecutionSummary(cards, jurisdiction);

  return {
    version: '1',
    cards,
    summary,
  };
}

function paragraphsFromPlainText(plain: string): ParagraphAnchor[] {
  const lines = plain.split(/\r?\n/).filter((l) => l.trim().length > 0);
  return lines.map((text, index) => ({
    rangeId: `p-${index}`,
    index,
    text: text.trim(),
    isHeading: text.length < 80 && /^[A-ZÁÉÍÓÚÑ]/.test(text) && !text.endsWith('.'),
  }));
}

function detectJurisdictionFromInstruction(instruction: string): string | undefined {
  if (/chilena|chile|RUT/i.test(instruction)) return 'CL';
  if (/peruana|perú|peru/i.test(instruction)) return 'PE';
  if (/españa|español/i.test(instruction)) return 'ES';
  return undefined;
}

function proposePatchesForParagraph(
  anchor: ParagraphAnchor,
  instruction: string,
  jurisdiction?: string,
): LegalPatchCard[] {
  const cards: LegalPatchCard[] = [];
  const text = anchor.text;

  if (jurisdiction === 'CL' && /adapta|legislación|normativa/i.test(instruction)) {
    if (/empleador.*razón social|\[Razón Social del Empleador\]/i.test(text)) {
      cards.push({
        id: createStepId('patch'),
        title: 'Editar párrafo',
        kind: 'replace',
        rangeId: anchor.rangeId,
        paragraphIndex: anchor.index,
        originalText: text,
        proposedText: text
          .replace(/\[Razón Social del Empleador\]/gi, '[Razón Social del Empleador]')
          .replace(/RUC|NIT/gi, 'RUT N°')
          .replace(/\[RUT del Empleador\]/gi, '[RUT de la presente empresa]'),
        legalBasis: 'Identificación tributaria conforme legislación chilena (RUT).',
        citations: [{ label: 'Código del Trabajo de Chile', type: 'normative' }],
        reasoning: 'Adaptación de identificadores societarios al formato chileno.',
        status: 'pending',
      });
    }

    if (/Modelo general de contrato laboral/i.test(text)) {
      cards.push({
        id: createStepId('patch'),
        title: 'Eliminar párrafo',
        kind: 'delete',
        rangeId: anchor.rangeId,
        paragraphIndex: anchor.index,
        originalText: text,
        proposedText: '',
        legalBasis: 'Subtítulo genérico no aplicable al documento final adaptado.',
        reasoning: 'Eliminar referencia a plantilla genérica extranjera.',
        status: 'pending',
      });
    }

    if (anchor.isHeading && /CONTRATO.*TRABAJO/i.test(text) && /INDEFINIDO.*INDEFINIDO/i.test(text)) {
      const cleaned = text.replace(/\s+INDEFINIDO\s+INDEFINIDO/i, ' INDEFINIDO');
      if (cleaned !== text) {
        cards.push({
          id: createStepId('patch'),
          title: 'Editar párrafo',
          kind: 'modify',
          rangeId: anchor.rangeId,
          paragraphIndex: anchor.index,
          originalText: text,
          proposedText: cleaned,
          legalBasis: 'Corrección de estilo y duplicidad en el título.',
          reasoning: 'Cambios de estilo en encabezado principal.',
          status: 'pending',
        });
      }
    }
  }

  if (/revisa.*riesgo|cláusula abusiva|riesgo laboral/i.test(instruction)) {
    if (/indemniz|responsabilidad ilimitada|renuncia.*derechos/i.test(text)) {
      cards.push({
        id: createStepId('patch'),
        title: 'Resaltar riesgo',
        kind: 'modify',
        rangeId: anchor.rangeId,
        paragraphIndex: anchor.index,
        originalText: text,
        proposedText: text,
        legalBasis: 'Cláusula potencialmente abusiva o desproporcionada.',
        reasoning: 'Revisar con abogado antes de aceptar.',
        status: 'pending',
      });
    }
  }

  return cards;
}

function buildExecutionSummary(
  cards: LegalPatchCard[],
  jurisdiction?: string,
): LegalPatchPlan['summary'] {
  const pending = cards.filter((c) => c.status === 'pending').length;
  return {
    changes: [
      `${cards.length} modificaciones propuestas`,
      jurisdiction ? `Adaptación orientada a jurisdicción ${jurisdiction}` : 'Análisis jurídico del documento',
      `${pending} cambios pendientes de aprobación`,
    ],
    sources: jurisdiction === 'CL' ? ['Código del Trabajo de Chile', 'Documento Word activo'] : ['Documento Word activo'],
    pendingActions: pending > 0 ? ['Revisar y aprobar parches en el chat', 'Validar cláusulas de riesgo'] : [],
  };
}
