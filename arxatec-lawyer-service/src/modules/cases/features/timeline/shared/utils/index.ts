import crypto from 'crypto';

export function normalizeParticipants(items: string[]): string[] {
  return items.map((x) => x.trim()).filter((x) => x.length > 0);
}

export function buildFingerprint(
  date_iso: string | null,
  title: string,
  description: string,
): string {
  const base = `${date_iso ?? ''}|${title}|${description}`;
  return crypto.createHash('sha1').update(base).digest('hex');
}
