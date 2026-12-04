import { getMessages } from "@/i18n";
import type { CollectionEvent } from "@/types";
import type { Locale } from "@/types";
import { getCollectionTypeLabel } from "@/lib/waste-type-labels";

export type NotificationAlertKind = "day_before" | "day_of" | "evening_missed" | "test";

function replacePlaceholders(
  template: string,
  values: Record<string, string>
): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template
  );
}

export function getNotificationAlertCopy(
  locale: Locale,
  kind: NotificationAlertKind,
  event: Pick<CollectionEvent, "type" | "typeLabel" | "collectionDate">,
  addressName: string
): { title: string; body: string } {
  const t = getMessages(locale);
  const type = getCollectionTypeLabel(event.type, t);
  const values = {
    type,
    address: addressName,
    collectionDate: event.collectionDate,
  };
  const alerts = t.notificationAlerts;
  switch (kind) {
    case "day_before":
      return {
        title: replacePlaceholders(alerts.tomorrowTitle, values),
        body: replacePlaceholders(alerts.tomorrowBody, values),
      };
    case "day_of":
      return {
        title: replacePlaceholders(alerts.todayTitle, values),
        body: replacePlaceholders(alerts.todayBody, values),
      };
    case "evening_missed":
      return {
        title: replacePlaceholders(alerts.eveningTitle, values),
        body: replacePlaceholders(alerts.eveningBody, values),
      };
    case "test":
      return { title: alerts.testTitle, body: alerts.testBody };
  }
}

export function getUnknownAddressLabel(locale: Locale): string {
  return getMessages(locale).common.unknown;
}