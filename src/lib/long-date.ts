const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/** "2026-12-22" as "22 December 2026". Anything that is not a date comes back as null. */
export function longDate(iso: string | null): string | null {
  const parts = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '')
  const month = parts ? MONTHS[Number(parts[2]) - 1] : undefined
  return parts && month ? `${Number(parts[3])} ${month} ${parts[1]}` : null
}
