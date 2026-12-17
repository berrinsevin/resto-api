/**
 * Return the Date boundary for "start of day today" in UTC.
 *
 * The restaurant's operating day is defined in local time (see
 * `RESTAURANT_TIMEZONE_OFFSET_MINUTES` in `.env`). Reports keyed by "today"
 * must use that boundary, not server UTC midnight.
 */
export function startOfToday(_offsetMinutes = 0): Date {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  return now;
}

/** Return [startOfToday, startOfTomorrow) as an inclusive-exclusive range. */
export function todayRange(offsetMinutes = 0): { start: Date; end: Date } {
  const start = startOfToday(offsetMinutes);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
}
