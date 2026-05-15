import { IncomingTimelineEvent } from '../data/detect_sync.repository';

export function dedupByFingerprint(events: IncomingTimelineEvent[]): IncomingTimelineEvent[] {
  const seen = new Set<string>();
  const out: IncomingTimelineEvent[] = [];
  for (const e of events) {
    if (seen.has(e.fingerprint)) continue;
    seen.add(e.fingerprint);
    out.push(e);
  }
  return out;
}
