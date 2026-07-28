/**
 * All display dates render in Africa/Johannesburg regardless of device
 * timezone (PART 4) — staff and residents are always in South Africa,
 * so a phone with the wrong clock region must not shift the record.
 */
export const FACILITY_TIME_ZONE = 'Africa/Johannesburg'

/** Accepts a Firestore Timestamp, Date, or millis and returns a Date. */
export function toDate(value) {
  if (value == null) return null
  if (value instanceof Date) return value
  if (typeof value.toDate === 'function') return value.toDate()
  return new Date(value)
}

export function startOfDaySAST(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: FACILITY_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
  // en-CA gives YYYY-MM-DD; treat that calendar day as midnight SAST (UTC+2).
  return new Date(`${parts}T00:00:00+02:00`)
}

export function daysSince(date, now = new Date()) {
  const a = startOfDaySAST(toDate(date))
  const b = startOfDaySAST(now)
  return Math.round((b - a) / (1000 * 60 * 60 * 24))
}

export function formatDateSAST(value, options = {}) {
  const date = toDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat('en-ZA', {
    timeZone: FACILITY_TIME_ZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date)
}

export function formatTimeSAST(value) {
  const date = toDate(value)
  if (!date) return ''
  return new Intl.DateTimeFormat('en-ZA', {
    timeZone: FACILITY_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

export function formatDateTimeSAST(value) {
  const date = toDate(value)
  if (!date) return ''
  return `${formatDateSAST(date)}, ${formatTimeSAST(date)}`
}

/** Plain-language relative label used on the resident list and page. */
export function formatRelativeDays(value, now = new Date()) {
  if (!value) return 'Not measured yet'
  const days = daysSince(value, now)
  if (days <= 0) return 'Measured today'
  if (days === 1) return 'Measured yesterday'
  return `Measured ${days} days ago`
}

export function formatOverdueDays(value, now = new Date()) {
  if (!value) return 'Not measured yet'
  const days = daysSince(value, now)
  return `Not measured for ${days} days`
}
