/**
 * Optional reference bands shown on the blood pressure chart (PART 2,
 * section 3). These are visual prompts for staff to review, never
 * diagnoses or advice — this app is a record-keeping tool, not a clinical
 * decision tool (see the Non-goal in the project brief).
 *
 * Off by default; toggled per-organisation in Settings. Whichever
 * guideline these numbers follow must be named on screen wherever the
 * bands are shown, since an unattributed coloured band is meaningless to
 * a visiting doctor.
 *
 * Source: South African Hypertension Society / ESC 2018 categories for
 * office blood pressure (mmHg). Adjust here only — nowhere else in the
 * app should encode these thresholds.
 */
export const BLOOD_PRESSURE_GUIDELINE_NAME =
  'South African Hypertension Society / ESC categories'

export const BLOOD_PRESSURE_REFERENCE_BANDS = [
  {
    key: 'low',
    label: 'Low',
    systolicMax: 90,
    diastolicMax: 60,
    color: '#93c5fd',
  },
  {
    key: 'normal',
    label: 'Normal',
    systolicMax: 129,
    diastolicMax: 84,
    color: '#86efac',
  },
  {
    key: 'high-normal',
    label: 'High-normal',
    systolicMax: 139,
    diastolicMax: 89,
    color: '#fde68a',
  },
  {
    key: 'grade-1',
    label: 'Grade 1 high blood pressure',
    systolicMax: 159,
    diastolicMax: 99,
    color: '#fdba74',
  },
  {
    key: 'grade-2',
    label: 'Grade 2 high blood pressure',
    systolicMax: 179,
    diastolicMax: 109,
    color: '#fca5a5',
  },
  {
    key: 'grade-3',
    label: 'Grade 3 high blood pressure',
    systolicMax: Infinity,
    diastolicMax: Infinity,
    color: '#f87171',
  },
]
