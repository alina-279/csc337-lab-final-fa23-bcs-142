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

/** "2027-01-05T09:00" from a datetime-local input, as an ISO instant. */
export const fromLocalInput = (value: string) => new Date(`${value}:00+05:00`).toISOString();
