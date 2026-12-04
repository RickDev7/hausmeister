export type GreetingMessages = {
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
};

import { getBerlinHour } from "@/lib/berlin-date";

export function getTimeGreeting(
  messages: GreetingMessages,
  now: Date = new Date()
): string {
  const hour = getBerlinHour(now);
  if (hour >= 5 && hour < 12) return messages.greetingMorning;
  if (hour >= 12 && hour < 18) return messages.greetingAfternoon;
  return messages.greetingEvening;
}