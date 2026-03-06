import type { Era, TimelineEvent } from "@/lib/types";

type ComparableFantasyDate = Pick<TimelineEvent, "eraId" | "year" | "month" | "day">;
type ComparableEra = Pick<Era, "id" | "startYear" | "endYear" | "resetYearToZero">;

// Returns a zero-based day index within the year.
// Example: month 0, day 1 -> 0.
// Returns -1 when inputs are invalid.
export function getDayIndex(month: number, day: number, monthLengths: number[]): number {
  if (!Number.isInteger(month) || !Number.isInteger(day) || month < 0 || day < 1) {
    return -1;
  }

  if (month >= monthLengths.length) {
    return -1;
  }

  const hasInvalidMonthLengths = monthLengths.some(
    (length) => !Number.isInteger(length) || length < 1,
  );

  if (hasInvalidMonthLengths) {
    return -1;
  }

  const currentMonthLength = monthLengths[month];
  if (day > currentMonthLength) {
    return -1;
  }

  const daysBeforeMonth = monthLengths
    .slice(0, month)
    .reduce((sum, length) => sum + length, 0);

  return daysBeforeMonth + (day - 1);
}

export function compareFantasyDates(
  a: ComparableFantasyDate,
  b: ComparableFantasyDate,
  eras: ComparableEra[],
  monthLengths: number[],
): number {
  const eraOrder = new Map<string, number>(eras.map((era, index) => [era.id, index]));

  // Unknown eras are pushed after known eras to keep sort predictable.
  const aEraIndex = eraOrder.get(a.eraId) ?? Number.MAX_SAFE_INTEGER;
  const bEraIndex = eraOrder.get(b.eraId) ?? Number.MAX_SAFE_INTEGER;

  if (aEraIndex !== bEraIndex) {
    return aEraIndex - bEraIndex;
  }

  if (a.year !== b.year) {
    return a.year - b.year;
  }

  const aDayIndex = getDayIndex(a.month, a.day, monthLengths);
  const bDayIndex = getDayIndex(b.month, b.day, monthLengths);

  if (aDayIndex !== bDayIndex) {
    return aDayIndex - bDayIndex;
  }

  return 0;
}

export function sortTimelineEventsByDate(
  events: TimelineEvent[],
  eras: Era[],
  monthLengths: number[],
): TimelineEvent[] {
  return [...events].sort((a, b) => {
    const dateComparison = compareFantasyDates(a, b, eras, monthLengths);

    if (dateComparison !== 0) {
      return dateComparison;
    }

    // Stable tie-breakers keep output deterministic when two events share one date.
    if (a.createdAt !== b.createdAt) {
      return a.createdAt - b.createdAt;
    }

    return a.id.localeCompare(b.id);
  });
}
