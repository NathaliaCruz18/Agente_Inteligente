/**
 * Returns the offset in minutes for an IANA timezone at the given date.
 * Uses Intl.DateTimeFormat with timeZoneName: 'longOffset' (e.g. "GMT-5", "GMT+5:30").
 */
function getOffsetMinutesForZone(timeZone: string, date: Date = new Date()): number {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "longOffset",
    });
    const parts = formatter.formatToParts(date);
    const tzPart = parts.find((p) => p.type === "timeZoneName");
    if (!tzPart?.value || tzPart.value === "GMT") return 0;
    const m = tzPart.value.match(/GMT([+-])(\d{1,2}):?(\d{2})?/);
    if (!m) return 0;
    const sign = m[1] === "+" ? 1 : -1;
    const h = parseInt(m[2], 10);
    const min = parseInt(m[3] || "0", 10);
    return sign * (h * 60 + min);
  } catch {
    return 0;
  }
}

export interface TimezoneOption {
  id: string;
  label: string;
  offset: string;
  offsetMinutes: number;
  /** Current time in that zone, 12h AM/PM format (e.g. "2:30 PM") */
  currentTime: string;
}

/**
 * Converts IANA timezones supported by the browser into objects with
 * id (IANA), label (readable), offset (e.g. "UTC-05:00"), and currentTime.
 * Sorted by offset then by label.
 */
export function getTimezoneOptions(): TimezoneOption[] {
  const date = new Date();
  let raw: string[] = [];
  try {
    raw = Intl.supportedValuesOf("timeZone");
  } catch {
    return [];
  }

  const options: TimezoneOption[] = raw.map((tz) => {
    const offsetMinutes = getOffsetMinutesForZone(tz, date);
    const sign = offsetMinutes >= 0 ? "+" : "-";
    const abs = Math.abs(offsetMinutes);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    const offset = `UTC${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    let currentTime = "";
    try {
      currentTime = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(date);
    } catch {
      currentTime = "—";
    }
    return {
      id: tz,
      label: tz.replace(/_/g, " "),
      offset,
      offsetMinutes,
      currentTime,
    };
  });

  options.sort((a, b) => {
    if (a.offsetMinutes !== b.offsetMinutes) return a.offsetMinutes - b.offsetMinutes;
    return a.label.localeCompare(b.label);
  });

  return options;
}
