import { format } from 'date-fns';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

export function formatDate(date: Date | null | undefined): string | null {
  if (!date) return null;
  return format(date, "d 'de' MMMM 'de' yyyy, HH:mm");
}

const ISO_FORMAT = "yyyy-MM-dd'T'HH:mm:ssXXX";

/** Convert to ISO string in the user's timezone (e.g. America/Lima). */
export function toUserTimezoneISO(date: Date, timezone: string | null | undefined): string {
  if (!timezone?.trim()) return date.toISOString();
  return formatInTimeZone(date, timezone.trim(), ISO_FORMAT);
}

/**
 * Interpretation: The date sent is interpreted as "local time of the user" and converted to UTC.
 * Note: ignores any offset/Z from the payload to force the user's timezone.
 */
export function parseDateAsUserTimezoneUtc(
  value: string,
  timezone: string | null | undefined,
): Date {
  const trimmed = value.trim();
  const match = trimmed.match(
    /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})?$/,
  );

  if (!match) {
    return new Date(trimmed);
  }

  const [, datePart, hh, mm, ss = '00'] = match;
  const localDateTime = `${datePart}T${hh}:${mm}:${ss}`;
  const tz = timezone?.trim() || 'UTC';
  return fromZonedTime(localDateTime, tz);
}
