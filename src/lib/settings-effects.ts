import type { AppSettings } from "@/types";

export function didPutOutLeadDaysChange(prev: AppSettings, next: AppSettings): boolean {
  return prev.putOutLeadDays !== next.putOutLeadDays;
}

export function didNotificationsChange(prev: AppSettings, next: AppSettings): boolean {
  return JSON.stringify(prev.notifications) !== JSON.stringify(next.notifications);
}

export function shouldResyncNotificationSchedule(prev: AppSettings, next: AppSettings): boolean {
  return didPutOutLeadDaysChange(prev, next) || didNotificationsChange(prev, next);
}