const DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });

/** Calendar YYYY-MM-DD in Vietnam. The server may run in UTC, where the day starts seven hours later. */
export function getCalendarDateString(d: Date = new Date()): string {
  return DAY.format(d);
}

export function calendarDateKeyFromDate(d: Date): string {
  return getCalendarDateString(d);
}
