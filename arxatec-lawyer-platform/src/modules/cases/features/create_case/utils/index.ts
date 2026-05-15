export const REFERENCE_CODE_PATH_SAFE_RE = /^[A-Za-z0-9._~-]+$/;

export function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const n = crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
  const suffix = 100 + (n % 900);
  return `EXP-${year}-${suffix}`;
}
