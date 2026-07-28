/**
 * The single source of truth for every vital sign this app records.
 *
 * Version one records exactly three things (systolic, diastolic, pulse) —
 * see PART 4B of the build brief. Nothing else in the app should hard-code
 * that assumption: the entry screen, validation, history table, export
 * columns and chart series are all derived from this file. Adding a fourth
 * measurement later means adding an entry here and a chart definition,
 * not rewriting the app.
 *
 * graph: which chart a measurement belongs to. Systolic/diastolic share an
 * axis and a chart because they share a unit and the gap between them is
 * meaningful; pulse gets its own chart because combining it would flatten
 * both (see PART 2, section 3).
 */
export const MEASUREMENTS = [
  {
    key: 'systolic',
    label: 'Top number (systolic)',
    shortLabel: 'Systolic',
    everydayLabel: 'Top number',
    clinicalLabel: 'Systolic',
    unit: '',
    min: 60,
    max: 260,
    graph: 'bloodPressure',
    color: '#0b6b64',
  },
  {
    key: 'diastolic',
    label: 'Bottom number (diastolic)',
    shortLabel: 'Diastolic',
    everydayLabel: 'Bottom number',
    clinicalLabel: 'Diastolic',
    unit: '',
    min: 30,
    max: 160,
    graph: 'bloodPressure',
    color: '#7c3aed',
  },
  {
    key: 'pulse',
    label: 'Heart rate (pulse)',
    shortLabel: 'Pulse',
    everydayLabel: 'Heart rate',
    clinicalLabel: 'Pulse',
    unit: 'bpm',
    min: 30,
    max: 200,
    graph: 'heartRate',
    color: '#0b6b64',
  },
]

export const MEASUREMENT_KEYS = MEASUREMENTS.map((m) => m.key)

export function getMeasurement(key) {
  return MEASUREMENTS.find((m) => m.key === key)
}

/** Charts derived from the measurements above (PART 2, section 3). */
export const GRAPHS = [
  {
    key: 'bloodPressure',
    title: 'Blood pressure over time',
    unit: '',
    series: MEASUREMENTS.filter((m) => m.graph === 'bloodPressure'),
  },
  {
    key: 'heartRate',
    title: 'Heart rate over time',
    unit: 'bpm',
    series: MEASUREMENTS.filter((m) => m.graph === 'heartRate'),
  },
]

/**
 * Cross-field checks that can't live on a single measurement (PART 2,
 * section 2's typo protection). Returns a warning message when a plausible
 * but unusual combination is entered — never blocks the save, just prompts
 * a confirmation.
 */
export function checkCrossFieldWarnings(values) {
  const warnings = []
  if (
    values.systolic != null &&
    values.diastolic != null &&
    values.systolic <= values.diastolic
  ) {
    warnings.push(
      `You entered ${values.systolic} over ${values.diastolic}. Is that correct?`,
    )
  }
  return warnings
}

/**
 * Per-measurement range checks — the other half of the typo protection
 * (PART 2, section 2). Never blocks the save, just prompts a confirmation.
 */
export function checkRangeWarnings(values) {
  const warnings = []
  for (const measurement of MEASUREMENTS) {
    const value = values[measurement.key]
    if (value == null) continue
    if (value < measurement.min || value > measurement.max) {
      warnings.push(
        `You entered a ${measurement.everydayLabel.toLowerCase()} of ${value}. Is that correct?`,
      )
    }
  }
  return warnings
}
