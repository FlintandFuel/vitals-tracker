import { createDemoCollection, makeDemoId } from './demoStore'
import { findDemoResidentIdByName, bumpLastReadingIfNewer } from './demoResidentsService'

function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000)
}

// A little deterministic "randomness" so the seed data is stable across
// reloads instead of jumping around, while still looking hand-recorded.
function wobble(seed, spread) {
  const x = Math.sin(seed * 999) * 10000
  return (x - Math.floor(x) - 0.5) * 2 * spread
}

/**
 * Generates a run of readings walking backward from `startDaysAgo`,
 * spaced `intervalDays` apart, drifting linearly by `driftPerStep` per
 * measurement so the trend graphs have something worth looking at —
 * exactly what "the trend graph" needs sample data for.
 */
function generateSeries({
  residentName,
  recordedByName,
  startDaysAgo,
  intervalDays,
  count,
  baseSystolic,
  baseDiastolic,
  basePulse,
  driftPerStep = 0,
  pulseDriftPerStep = 0,
}) {
  const residentId = findDemoResidentIdByName(residentName)
  const readings = []
  for (let i = 0; i < count; i += 1) {
    const daysAgoForStep = startDaysAgo + i * intervalDays
    const systolic = Math.round(baseSystolic + driftPerStep * i + wobble(i + 1, 4))
    const diastolic = Math.round(baseDiastolic + driftPerStep * 0.6 * i + wobble(i + 2, 3))
    const pulse = Math.round(basePulse + pulseDriftPerStep * i + wobble(i + 3, 3))
    readings.push({
      id: makeDemoId(),
      residentId,
      takenAt: daysAgo(daysAgoForStep),
      systolic,
      diastolic,
      pulse,
      position: 'sitting',
      arm: 'left',
      note: '',
      recordedBy: 'demo',
      recordedByName,
      source: 'manual',
      amended: false,
      amendments: [],
      status: 'active',
      createdAt: daysAgo(daysAgoForStep),
    })
  }
  return readings
}

const collection = createDemoCollection([
  // Trending upward over six months — the story worth showing off.
  ...generateSeries({
    residentName: 'Nomvula Dlamini',
    recordedByName: 'Sarah',
    startDaysAgo: 0,
    intervalDays: 7,
    count: 26,
    baseSystolic: 128,
    baseDiastolic: 82,
    basePulse: 74,
    driftPerStep: -0.7,
    pulseDriftPerStep: -0.05,
  }),
  // Stable, unremarkable — most residents most of the time.
  ...generateSeries({
    residentName: 'Piet van der Merwe',
    recordedByName: 'Sarah',
    startDaysAgo: 2,
    intervalDays: 7,
    count: 20,
    baseSystolic: 122,
    baseDiastolic: 78,
    basePulse: 70,
  }),
  // Drifting upward — the kind of trend a visiting doctor would want to see.
  ...generateSeries({
    residentName: 'Elsie Botha',
    recordedByName: 'Thandiwe',
    startDaysAgo: 8,
    intervalDays: 7,
    count: 18,
    baseSystolic: 132,
    baseDiastolic: 84,
    basePulse: 76,
    driftPerStep: 0.9,
    pulseDriftPerStep: 0.15,
  }),
  // Sparse and overdue — only a handful of older readings.
  ...generateSeries({
    residentName: 'Themba Nkosi',
    recordedByName: 'Sarah',
    startDaysAgo: 20,
    intervalDays: 10,
    count: 5,
    baseSystolic: 146,
    baseDiastolic: 92,
    basePulse: 84,
  }),
  // Never measured — Margaret Adams intentionally has no readings, to
  // exercise the "no history yet" empty state on the graphs.
  // Fortnightly interval, stable.
  ...generateSeries({
    residentName: 'Johannes Pretorius',
    recordedByName: 'Thandiwe',
    startDaysAgo: 5,
    intervalDays: 14,
    count: 14,
    baseSystolic: 124,
    baseDiastolic: 80,
    basePulse: 72,
  }),
])

export function subscribeToReadings(residentId, onChange) {
  return collection.subscribe((rows) => {
    onChange(
      rows
        .filter((r) => r.residentId === residentId)
        .sort((a, b) => b.takenAt - a.takenAt)
        .slice(0, 100),
    )
  })
}

export async function addReading(residentId, {
  takenAt,
  systolic,
  diastolic,
  pulse,
  position,
  arm,
  note,
  recordedByUid,
  recordedByName,
}) {
  const reading = collection.insert({
    id: makeDemoId(),
    residentId,
    takenAt,
    systolic,
    diastolic,
    pulse,
    position: position || null,
    arm: arm || null,
    note: note || '',
    recordedBy: recordedByUid,
    recordedByName,
    source: 'manual',
    amended: false,
    amendments: [],
    status: 'active',
    createdAt: new Date(),
  })
  bumpLastReadingIfNewer(residentId, takenAt)
  return reading.id
}
