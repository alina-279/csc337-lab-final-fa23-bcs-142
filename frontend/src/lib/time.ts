// The labs are in Pakistan, so times are entered and shown in Pakistan time (UTC+5, no DST)
// wherever the browser or the server happens to be.
const TIME_ZONE = "Asia/Karachi";

const dateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

const day = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, dateStyle: "medium" });
const time = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, timeStyle: "short" });

/** "7 Mar 2031, 09:00 to 10:00", repeating the date only when it changes. */
export function formatRange(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const until = day.format(start) === day.format(end) ? time.format(end) : formatDateTime(endIso);
  return `${formatDateTime(startIso)} to ${until}`;
}

/** "2027-01-05T09:00" from a datetime-local input, as an ISO instant. */
export const fromLocalInput = (value: string) => new Date(`${value}:00+05:00`).toISOString();
