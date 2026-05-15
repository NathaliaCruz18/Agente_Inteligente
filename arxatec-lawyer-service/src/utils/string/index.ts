import { Buffer } from 'buffer';

export function normalizeFilenameEncoding(name: string): string {
  try {
    const decoded = Buffer.from(name, 'latin1').toString('utf8');
    const hasReplacement = decoded.includes('\uFFFD');
    if (!hasReplacement && decoded !== name) return decoded;
  } catch {
    return name;
  }
  return name;
}

export const cleanExtractedText = (text: string): string => {
  return text
    .replace(/[^\S\n]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};
