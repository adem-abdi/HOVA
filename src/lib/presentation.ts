import type { Language } from "@/lib/dictionary";

const mogadishuTimeZone = "Africa/Mogadishu";

function localeFor(language: Language): string {
  return language === "so" ? "so-SO" : "en-US";
}

export function formatPropertyDate(date: string, language: Language): string {
  const parsed = new Date(`${date}T00:00:00+03:00`);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat(localeFor(language), {
    timeZone: mogadishuTimeZone,
    dateStyle: "medium",
  }).format(parsed);
}

export function formatFutureAvailability(date: string, language: Language, now = new Date()): string | null {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: mogadishuTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return date > today ? formatPropertyDate(date, language) : null;
}
