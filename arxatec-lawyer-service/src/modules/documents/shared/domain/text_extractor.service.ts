import { Buffer } from 'node:buffer';
import { createCanvas } from '@napi-rs/canvas';
import Tesseract from 'tesseract.js';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { logger } from '../../../../config';
import { cleanExtractedText, extractTextFromAudio } from '../../../../utils';

interface TextItem {
  str: string;
}

const MIN_OCR_CONFIDENCE = 30;
const MIN_MEANINGFUL_TEXT_LENGTH = 2;

/** Above this threshold we skip PDF OCR (text layer is sufficient). */
const MIN_PDF_TEXT_LAYER_CHARS = 50;
/** Caps OCR work on very long PDFs to avoid extreme load. */
const MAX_PDF_PAGES_FOR_OCR = 80;
/** Approximate pixel budget per page when rasterizing for OCR. */
const MAX_PAGE_PIXELS_FOR_OCR = 4_000_000;

const isOcrTextMeaningful = (text: string, confidence: number): boolean => {
  if (confidence < MIN_OCR_CONFIDENCE) return false;

  const cleaned = cleanExtractedText(text);
  if (cleaned.length < MIN_MEANINGFUL_TEXT_LENGTH) return false;

  const alphanumericRatio =
    (cleaned.match(/[a-záéíóúñA-ZÁÉÍÓÚÑ0-9]/g)?.length ?? 0) / cleaned.length;
  return alphanumericRatio > 0.3;
};

/**
 * Scanned PDFs usually yield little or no text from getTextContent().
 * When the text layer is insufficient, we rasterize and run OCR (Tesseract).
 */
const isPdfTextLayerInsufficient = (cleaned: string): boolean => {
  if (cleaned.length === 0) return true;
  if (cleaned.length >= MIN_PDF_TEXT_LAYER_CHARS) {
    const alphanumeric = cleaned.match(/[a-záéíóúñA-ZÁÉÍÓÚÑ0-9]/g)?.length ?? 0;
    const ratio = alphanumeric / cleaned.length;
    return ratio < 0.12;
  }
  const alphanumeric = cleaned.match(/[a-záéíóúñA-ZÁÉÍÓÚÑ0-9]/g)?.length ?? 0;
  if (cleaned.length >= 12 && alphanumeric / cleaned.length > 0.55) {
    return false;
  }
  return alphanumeric < 28;
};

const extractPdfTextLayer = async (pdfDocument: PDFDocumentProxy): Promise<string> => {
  let fullText = '';
  const numPages = pdfDocument.numPages;

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdfDocument.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: unknown) => (item as TextItem).str).join(' ');
    fullText += pageText + '\n';
  }

  return fullText;
};

const ocrPdfPages = async (pdfDocument: PDFDocumentProxy): Promise<string | null> => {
  const numPages = pdfDocument.numPages;
  const pagesToOcr = Math.min(numPages, MAX_PDF_PAGES_FOR_OCR);
  if (numPages > MAX_PDF_PAGES_FOR_OCR) {
    logger.warn(
      { numPages, maxPages: MAX_PDF_PAGES_FOR_OCR },
      'Large PDF: OCR limited to first pages only',
    );
  }

  const parts: string[] = [];

  for (let pageNum = 1; pageNum <= pagesToOcr; pageNum++) {
    const page = await pdfDocument.getPage(pageNum);
    const baseViewport = page.getViewport({ scale: 1 });
    let scale = 2;
    const pixelsAtScale = baseViewport.width * baseViewport.height * scale * scale;
    if (pixelsAtScale > MAX_PAGE_PIXELS_FOR_OCR) {
      scale = Math.sqrt(MAX_PAGE_PIXELS_FOR_OCR / (baseViewport.width * baseViewport.height));
      scale = Math.max(1, Math.min(scale, 2.5));
    }

    const viewport = page.getViewport({ scale });
    const width = Math.max(1, Math.floor(viewport.width));
    const height = Math.max(1, Math.floor(viewport.height));

    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    await page.render({
      canvas: canvas as unknown as HTMLCanvasElement,
      canvasContext: ctx as unknown as CanvasRenderingContext2D,
      viewport,
    }).promise;

    const pngBuffer = canvas.toBuffer('image/png');
    const ocrText = await extractTextFromImage(pngBuffer);
    if (ocrText) {
      parts.push(ocrText);
    }
  }

  if (parts.length === 0) {
    return null;
  }
  return cleanExtractedText(parts.join('\n\n'));
};

const extractTextFromPdf = async (buffer: Buffer): Promise<string | null> => {
  const uint8Array = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
  const pdfDocument = await loadingTask.promise;

  const rawLayer = await extractPdfTextLayer(pdfDocument);
  const fromTextLayer = cleanExtractedText(rawLayer);

  if (!isPdfTextLayerInsufficient(fromTextLayer)) {
    return fromTextLayer.length > 0 ? fromTextLayer : null;
  }

  logger.info(
    { textLayerLength: fromTextLayer.length },
    'PDF text layer insufficient; falling back to OCR',
  );

  const fromOcr = await ocrPdfPages(pdfDocument);
  return fromOcr;
};

const extractTextFromWord = async (buffer: Buffer): Promise<string> => {
  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ buffer });
  return cleanExtractedText(result.value || '');
};

const extractTextFromImage = async (buffer: Buffer): Promise<string | null> => {
  const {
    data: { text, confidence },
  } = await Tesseract.recognize(buffer, 'spa+eng');

  if (!isOcrTextMeaningful(text, confidence)) {
    logger.info({ confidence, textLength: text.length }, 'OCR found no meaningful text in image');
    return null;
  }

  return cleanExtractedText(text);
};

export const extractTextFromBuffer = async (
  buffer: Buffer,
  mimeType: string,
): Promise<string | null> => {
  const normalizedMime = mimeType.toLowerCase();

  // PDF
  if (normalizedMime === 'application/pdf') {
    return extractTextFromPdf(buffer);
  }

  // WORD DOCUMENTS
  if (
    normalizedMime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    normalizedMime === 'application/msword'
  ) {
    return extractTextFromWord(buffer);
  }

  // IMAGES (OCR with Tesseract)
  if (normalizedMime.startsWith('image/')) {
    return extractTextFromImage(buffer);
  }

  // AUDIO FILES (using Groq Whisper API)
  if (normalizedMime.startsWith('audio/')) {
    return extractTextFromAudio(buffer, mimeType);
  }

  // TEXT FILES
  if (normalizedMime.startsWith('text/') || normalizedMime === 'application/json') {
    return buffer.toString('utf8');
  }

  logger.warn({ mimeType }, 'Unsupported MIME type for text extraction');
  return null;
};
