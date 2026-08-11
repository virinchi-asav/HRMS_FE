// Backend datetimes are always UTC but serialized without a timezone designator
// (Python's naive datetime.utcnow() -> a plain ISO string with no "Z"/offset).
// `new Date("2026-01-01T00:00:00")` is parsed as LOCAL time per the JS spec, which
// silently shifts every deadline/timestamp by the browser's UTC offset - for a positive
// offset (e.g. IST, UTC+5:30) this makes a still-valid deadline look already expired,
// instantly auto-submitting a task assessment the moment it's opened. Treat any
// timezone-less datetime string from the backend as UTC by appending "Z" before handing
// it to Date().
export function parseUtc(dateString) {
  if (!dateString) return null;
  const hasTimezone = /Z$|[+-]\d{2}:?\d{2}$/.test(dateString);
  return new Date(hasTimezone ? dateString : `${dateString}Z`);
}
