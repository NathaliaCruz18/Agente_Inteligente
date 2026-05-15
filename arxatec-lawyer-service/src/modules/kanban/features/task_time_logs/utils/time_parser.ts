export function parseTimeStringToSeconds(timeStr: string): number {
  if (!timeStr) return 0;

  const hRegex = /(\d+)\s*h/i;
  const mRegex = /(\d+)\s*m/i;
  const sRegex = /(\d+)\s*s/i;

  const hMatch = timeStr.match(hRegex);
  const mMatch = timeStr.match(mRegex);
  const sMatch = timeStr.match(sRegex);

  let totalSeconds = 0;
  if (hMatch) totalSeconds += parseInt(hMatch[1], 10) * 3600;
  if (mMatch) totalSeconds += parseInt(mMatch[1], 10) * 60;
  if (sMatch) totalSeconds += parseInt(sMatch[1], 10);

  if (!hMatch && !mMatch && !sMatch) {
    const rawNumber = parseFloat(timeStr.trim());
    if (!isNaN(rawNumber)) {
      totalSeconds = rawNumber * 3600;
    }
  }

  return totalSeconds;
}

export function formatSecondsToTimeString(seconds: number): string {
  if (seconds <= 0) return '0m';

  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  const parts = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  if (s > 0 && h === 0) parts.push(`${s}s`);

  return parts.length > 0 ? parts.join(' ') : '0m';
}
