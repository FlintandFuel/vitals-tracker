/**
 * How often residents are expected to be measured, and when the list
 * treats a resident as "due" or "overdue" (PART 2, section 1). Kept here,
 * not hard-coded in the status calculation, so a home that wants a
 * different rhythm can change one number.
 */
export const MEASUREMENT_INTERVAL_OPTIONS = [7, 14]
export const DEFAULT_MEASUREMENT_INTERVAL_DAYS = 7

/** "Due now" once one interval has passed since the last reading. */
export const DUE_AFTER_INTERVALS = 1

/** "Overdue" once this many intervals have passed since the last reading. */
export const OVERDUE_AFTER_INTERVALS = 2
