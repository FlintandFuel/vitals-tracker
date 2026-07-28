import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useResidentsService } from '../contexts/ResidentsServiceContext'
import { useReadingsService } from '../contexts/ReadingsServiceContext'
import { useAuth } from '../contexts/AuthContext'
import { MEASUREMENTS, checkCrossFieldWarnings, checkRangeWarnings } from '../config/measurements'
import { setPendingConfirmation } from '../utils/pendingConfirmation'
import PageHeader from '../components/layout/PageHeader'
import PlainMessage from '../components/ui/PlainMessage'
import NumberKeypad from '../components/keypad/NumberKeypad'
import DemoBanner from '../demo/DemoBanner'

const MAX_DIGITS = 3

function buildTakenAt(dateChoice, customDate) {
  const now = new Date()
  if (dateChoice === 'today') return now
  if (dateChoice === 'yesterday') {
    const d = new Date(now)
    d.setDate(d.getDate() - 1)
    return d
  }
  const [y, m, day] = customDate.split('-').map(Number)
  const d = new Date(now)
  d.setFullYear(y, m - 1, day)
  return d
}

const DATE_CHOICES = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'custom', label: 'Choose a date' },
]

const POSITION_OPTIONS = ['Sitting', 'Standing', 'Lying']
const ARM_OPTIONS = ['Left', 'Right']

export default function RecordMeasurement() {
  const { residentId } = useParams()
  const navigate = useNavigate()
  const { subscribeToResident } = useResidentsService()
  const { addReading } = useReadingsService()
  const { authUser, orgUser } = useAuth()

  const [resident, setResident] = useState(undefined)
  const [values, setValues] = useState({ systolic: '', diastolic: '', pulse: '' })
  const [activeIndex, setActiveIndex] = useState(0)
  const [dateChoice, setDateChoice] = useState('today')
  const [customDate, setCustomDate] = useState('')
  const [showNote, setShowNote] = useState(false)
  const [position, setPosition] = useState('')
  const [arm, setArm] = useState('')
  const [note, setNote] = useState('')
  const [warnings, setWarnings] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const warningRef = useRef(null)

  useEffect(() => {
    return subscribeToResident(residentId, setResident)
  }, [subscribeToResident, residentId])

  // The warning renders at the end of a scrollable area squeezed between
  // the header and the fixed keypad — on a short phone screen it can
  // otherwise land below the fold, out of sight, right when it matters
  // most (PART 1, rule 7 — never ambiguous).
  useEffect(() => {
    if (warnings.length > 0) {
      warningRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [warnings])

  const activeKey = MEASUREMENTS[activeIndex].key
  const isLastField = activeIndex === MEASUREMENTS.length - 1

  function handleDigit(digit) {
    setValues((prev) => {
      const current = prev[activeKey]
      if (current.length >= MAX_DIGITS) return prev
      const next = current + digit
      const updated = { ...prev, [activeKey]: next }
      // Auto-advance once a plausible number is complete (PART 2, section 2).
      if (next.length >= MAX_DIGITS && activeIndex < MEASUREMENTS.length - 1) {
        setActiveIndex(activeIndex + 1)
      }
      return updated
    })
  }

  function handleDelete() {
    setValues((prev) => ({ ...prev, [activeKey]: prev[activeKey].slice(0, -1) }))
  }

  function handleNext() {
    if (!isLastField) {
      setActiveIndex(activeIndex + 1)
    } else {
      attemptSave()
    }
  }

  function numericValues() {
    const result = {}
    for (const m of MEASUREMENTS) {
      result[m.key] = values[m.key] === '' ? null : Number(values[m.key])
    }
    return result
  }

  function attemptSave() {
    const nums = numericValues()
    if (Object.values(nums).some((v) => v == null)) {
      setError('Fill in all three numbers before saving.')
      return
    }
    setError('')
    const foundWarnings = [...checkRangeWarnings(nums), ...checkCrossFieldWarnings(nums)]
    if (foundWarnings.length > 0) {
      setWarnings(foundWarnings)
      return
    }
    performSave(nums)
  }

  async function performSave(nums) {
    setSaving(true)
    setError('')
    try {
      const takenAt = buildTakenAt(dateChoice, customDate)
      await addReading(residentId, {
        takenAt,
        systolic: nums.systolic,
        diastolic: nums.diastolic,
        pulse: nums.pulse,
        position: position || null,
        arm: arm || null,
        note,
        recordedByUid: authUser?.uid,
        recordedByName: orgUser?.displayName || 'Staff',
      })
      setPendingConfirmation({
        title: 'Measurement saved',
        details: `${nums.systolic}/${nums.diastolic}, pulse ${nums.pulse}`,
      })
      navigate(-1)
    } catch {
      setError("That couldn't be saved. Check your connection and try again.")
      setSaving(false)
    }
  }

  if (resident === undefined) {
    return (
      <div className="flex h-dvh flex-col bg-surface-muted">
        <DemoBanner />
        <PageHeader title="Loading…" back />
        <PlainMessage>Loading this person's details…</PlainMessage>
      </div>
    )
  }

  return (
    <div className="flex h-dvh flex-col bg-surface-muted">
      <DemoBanner />
      <PageHeader title="Record measurement" back />

      <div
        className="border-b border-border bg-surface px-4 py-3"
        aria-live="polite"
      >
        <p className="text-name font-semibold text-ink">{resident?.fullName}</p>
        <p className="text-ink-muted">{resident?.roomNumber}</p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 space-y-5">
        <div>
          <p className="mb-2 font-semibold text-ink">Date</p>
          <div className="flex gap-2">
            {DATE_CHOICES.map((choice) => (
              <button
                key={choice.key}
                type="button"
                onClick={() => setDateChoice(choice.key)}
                className={`min-h-[52px] flex-1 rounded-xl border-2 text-[0.9rem] font-semibold ${
                  dateChoice === choice.key ? 'border-accent text-accent' : 'border-border text-ink-muted'
                }`}
              >
                {choice.label}
              </button>
            ))}
          </div>
          {dateChoice === 'custom' && (
            <input
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              max={new Date().toISOString().slice(0, 10)}
              className="mt-2 w-full min-h-[52px] rounded-xl border border-border px-4 text-ink"
            />
          )}
        </div>

        <div className="space-y-3">
          {MEASUREMENTS.map((measurement, index) => (
            <button
              key={measurement.key}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`w-full rounded-xl border-2 px-4 py-3 text-left ${
                activeIndex === index ? 'border-accent bg-surface' : 'border-border bg-surface'
              }`}
            >
              <p className="font-semibold text-ink">{measurement.label}</p>
              <p className="text-entry font-bold text-ink">
                {values[measurement.key] || '—'}
                {measurement.unit && values[measurement.key] ? ` ${measurement.unit}` : ''}
              </p>
            </button>
          ))}
        </div>

        {warnings.length > 0 && (
          <div ref={warningRef} className="space-y-3 rounded-xl border border-status-due p-4">
            {warnings.map((w) => (
              <p key={w} className="font-semibold text-ink">
                {w}
              </p>
            ))}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setWarnings([])
                  performSave(numericValues())
                }}
                className="min-h-[52px] flex-1 rounded-xl bg-accent font-semibold text-accent-contrast"
              >
                Yes, that's correct
              </button>
              <button
                type="button"
                onClick={() => setWarnings([])}
                className="min-h-[52px] flex-1 rounded-xl border border-border font-semibold text-ink-muted"
              >
                Let me fix it
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowNote((v) => !v)}
          className="min-h-[52px] w-full rounded-xl border border-border px-4 text-left font-semibold text-ink-muted"
        >
          {showNote ? 'Hide note' : 'Add a note (optional)'}
        </button>

        {showNote && (
          <div className="space-y-4 rounded-xl border border-border p-4">
            <div>
              <p className="mb-2 font-semibold text-ink">Position</p>
              <div className="flex gap-2">
                {POSITION_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setPosition(option === position ? '' : option)}
                    className={`min-h-[48px] flex-1 rounded-xl border-2 text-[0.9rem] font-semibold ${
                      position === option ? 'border-accent text-accent' : 'border-border text-ink-muted'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 font-semibold text-ink">Arm</p>
              <div className="flex gap-2">
                {ARM_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setArm(option === arm ? '' : option)}
                    className={`min-h-[48px] flex-1 rounded-xl border-2 text-[0.9rem] font-semibold ${
                      arm === option ? 'border-accent text-accent' : 'border-border text-ink-muted'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="note" className="mb-2 block font-semibold text-ink">
                Note
              </label>
              <textarea
                id="note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-border px-4 py-3 text-ink"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="rounded-lg bg-status-overdue-bg px-4 py-3 font-semibold text-status-overdue">
            {error}
          </p>
        )}
      </div>

      <NumberKeypad
        onDigit={handleDigit}
        onDelete={handleDelete}
        onNext={handleNext}
        nextLabel={saving ? 'Saving…' : isLastField ? 'Save' : 'Next'}
        nextDisabled={saving}
      />
    </div>
  )
}
