"use client";

import { useEffect } from "react";
import { trackEvent, type AnalyticsEventName } from "@/lib/analytics";

interface ViewTrackerProps {
  event: AnalyticsEventName;
  payload: Record<string, string>;
}

export function ViewTracker({ event, payload }: ViewTrackerProps) {
  useEffect(() => {
    trackEvent(event, payload);
  }, [event, payload]);

  return null;
}
