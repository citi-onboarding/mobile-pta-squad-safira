// Every moment is shown in DistriLux's own time (Recife), so the manager sees
// the same time as the company and the portal, wherever the phone is.
const recifeParts = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Recife",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function partsOf(timestamp: number): Record<string, string> {
  return Object.fromEntries(
    recifeParts.formatToParts(timestamp).map((part) => [part.type, part.value]),
  );
}

/** A moment as DD/MM/YYYY HH:mm, the same format as the portal. */
export function formatDateTime(timestamp: number): string {
  const parts = partsOf(timestamp);
  return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`;
}

/** The day of a moment as DD/MM/YYYY. */
export function formatDay(timestamp: number): string {
  const parts = partsOf(timestamp);
  return `${parts.day}/${parts.month}/${parts.year}`;
}

/** The time of a moment as HH:mm. */
export function formatTime(timestamp: number): string {
  const parts = partsOf(timestamp);
  return `${parts.hour}:${parts.minute}`;
}

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Reads YYYY-MM-DD from the text, so no time zone can move the day. */
function calendarParts(date: string): [string, string, string] {
  const match = CALENDAR_DATE.exec(date);

  if (!match) {
    throw new TypeError("Calendar dates must use YYYY-MM-DD.");
  }

  return [match[1], match[2], match[3]];
}

/**
 * A calendar date from the API (YYYY-MM-DD, such as the first day of a week)
 * as DD/MM. It is not a moment in time, so it is read from the text.
 */
export function formatWeekDay(date: string): string {
  const [, month, day] = calendarParts(date);
  return `${day}/${month}`;
}

/**
 * A calendar date from the API (YYYY-MM-DD, such as a last purchase) as
 * DD/MM/YYYY, read from the text.
 */
export function formatCalendarDate(date: string): string {
  const [year, month, day] = calendarParts(date);
  return `${day}/${month}/${year}`;
}
