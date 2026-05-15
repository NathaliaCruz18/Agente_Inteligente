import mixpanel from "mixpanel-browser";
import { MIXPANEL_TOKEN } from "@/config/env";

const isEnabled = Boolean(MIXPANEL_TOKEN);

if (isEnabled) {
  mixpanel.init(MIXPANEL_TOKEN, {
    track_pageview: false,
    persistence: "localStorage",
    debug: import.meta.env.DEV,
  });
}

export interface AnalyticsUserProps {
  $name: string;
  $email: string;
  role?: string;
}

export const analytics = {
  identify(userId: string, props: AnalyticsUserProps): void {
    if (!isEnabled) return;
    mixpanel.identify(userId);
    mixpanel.people.set(props);
  },

  reset(): void {
    if (!isEnabled) return;
    mixpanel.reset();
  },

  track(event: string, properties?: Record<string, unknown>): void {
    if (!isEnabled) return;
    mixpanel.track(event, properties);
  },

  pageView(path: string): void {
    if (!isEnabled) return;
    mixpanel.track("page_viewed", { path });
  },
};
