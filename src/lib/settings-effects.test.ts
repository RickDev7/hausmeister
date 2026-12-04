import { describe, expect, it } from "vitest";
import { DEFAULT_APP_SETTINGS } from "@/types";
import {
  didPutOutLeadDaysChange,
  shouldResyncNotificationSchedule,
} from "./settings-effects";

describe("settings-effects", () => {
  it("detects putOutLeadDays changes", () => {
    expect(
      didPutOutLeadDaysChange(DEFAULT_APP_SETTINGS, {
        ...DEFAULT_APP_SETTINGS,
        putOutLeadDays: 0,
      })
    ).toBe(true);
    expect(
      didPutOutLeadDaysChange(DEFAULT_APP_SETTINGS, {
        ...DEFAULT_APP_SETTINGS,
        locale: "en",
      })
    ).toBe(false);
  });

  it("resyncs notifications when lead days or notification prefs change", () => {
    expect(
      shouldResyncNotificationSchedule(DEFAULT_APP_SETTINGS, {
        ...DEFAULT_APP_SETTINGS,
        putOutLeadDays: 2,
      })
    ).toBe(true);
    expect(
      shouldResyncNotificationSchedule(DEFAULT_APP_SETTINGS, {
        ...DEFAULT_APP_SETTINGS,
        notifications: {
          ...DEFAULT_APP_SETTINGS.notifications,
          dayOfTime: "09:00",
        },
      })
    ).toBe(true);
    expect(
      shouldResyncNotificationSchedule(DEFAULT_APP_SETTINGS, {
        ...DEFAULT_APP_SETTINGS,
        viewMode: "compact",
      })
    ).toBe(false);
  });
});