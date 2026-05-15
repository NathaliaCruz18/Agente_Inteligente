import HTMLtoDOCX from 'html-to-docx';
import { Buffer } from 'node:buffer';
import { error } from 'node:console';

export const generateWordFromHtml = async (html: string): Promise<Buffer> => {
  try {
    const docxBuffer = await HTMLtoDOCX(html, undefined, {
      footer: true,
      pageNumber: true,
    });

    return docxBuffer as unknown as Buffer;
  } catch {
    throw error;
  }
};
