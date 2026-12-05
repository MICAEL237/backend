export const DAILY_REJECTION_THRESHOLD = 5;
export const LIFETIME_REJECTION_THRESHOLD = 15;
export const REJECTION_TIME_ZONE = "Africa/Douala";

export function getRejectionDayRange(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: REJECTION_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const value = (type: string) =>
    parts.find((part) => part.type === type)?.value;
  const year = value("year");
  const month = value("month");
  const day = value("day");

  if (!year || !month || !day) {
    throw new Error("Impossible de déterminer la date locale");
  }

  const dayKey = `${year}-${month}-${day}`;
  const start = new Date(`${dayKey}T00:00:00+01:00`);

  return {
    dayKey,
    start,
    end: new Date(start.getTime() + 24 * 60 * 60 * 1000),
  };
}
