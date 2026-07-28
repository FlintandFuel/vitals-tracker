import {
  DEFAULT_MEASUREMENT_INTERVAL_DAYS,
  DUE_AFTER_INTERVALS,
  OVERDUE_AFTER_INTERVALS,
} from '../config/schedule'
import { daysSince, formatRelativeDays, formatOverdueDays } from './dates'

/**
 * Status pills always carry both a colour and a word (PART 1, rule 6) —
 * callers must render `label`, never colour alone.
 */
export function computeResidentStatus(resident, now = new Date()) {
  const intervalDays =
    resident.measurementIntervalDays || DEFAULT_MEASUREMENT_INTERVAL_DAYS

  if (!resident.lastReadingAt) {
    return {
      status: 'overdue',
      label: 'Overdue',
      description: 'Not measured yet',
    }
  }

  const days = daysSince(resident.lastReadingAt, now)

  if (days >= intervalDays * OVERDUE_AFTER_INTERVALS) {
    return {
      status: 'overdue',
      label: 'Overdue',
      description: formatOverdueDays(resident.lastReadingAt, now),
    }
  }

  if (days >= intervalDays * DUE_AFTER_INTERVALS) {
    return {
      status: 'due',
      label: 'Due now',
      description: formatRelativeDays(resident.lastReadingAt, now),
    }
  }

  return {
    status: 'good',
    label: 'Up to date',
    description: formatRelativeDays(resident.lastReadingAt, now),
  }
}

/** Sort order for the resident list: overdue, then due, then alphabetical. */
const STATUS_SORT_WEIGHT = { overdue: 0, due: 1, good: 2 }

export function sortResidents(residents, now = new Date()) {
  return [...residents].sort((a, b) => {
    const statusA = computeResidentStatus(a, now).status
    const statusB = computeResidentStatus(b, now).status
    const weightDiff = STATUS_SORT_WEIGHT[statusA] - STATUS_SORT_WEIGHT[statusB]
    if (weightDiff !== 0) return weightDiff
    return a.fullName.localeCompare(b.fullName)
  })
}
