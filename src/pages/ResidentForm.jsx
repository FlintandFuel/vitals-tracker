import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useResidentsService } from '../contexts/ResidentsServiceContext'
import { useAuth } from '../contexts/AuthContext'
import { setPendingConfirmation } from '../utils/pendingConfirmation'
import PageHeader from '../components/layout/PageHeader'
import Button from '../components/ui/Button'
import { MEASUREMENT_INTERVAL_OPTIONS, DEFAULT_MEASUREMENT_INTERVAL_DAYS } from '../config/schedule'

const INTERVAL_LABELS = { 7: 'Every week', 14: 'Every two weeks' }

/** Handles both "Add a person" and editing an existing resident's details. */
export default function ResidentForm({ mode, resident }) {
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { residentId } = useParams()
  const { addResident, updateResident } = useResidentsService()
  const { authUser } = useAuth()

  const [fullName, setFullName] = useState(resident?.fullName || '')
  const [roomNumber, setRoomNumber] = useState(resident?.roomNumber || '')
  const [showMore, setShowMore] = useState(false)
  const [dateOfBirth, setDateOfBirth] = useState(resident?.dateOfBirth || '')
  const [admissionDate, setAdmissionDate] = useState(resident?.admissionDate || '')
  const [notes, setNotes] = useState(resident?.notes || '')
  const [measurementIntervalDays, setMeasurementIntervalDays] = useState(
    resident?.measurementIntervalDays || DEFAULT_MEASUREMENT_INTERVAL_DAYS,
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!fullName.trim() || !roomNumber.trim()) return
    setSaving(true)
    setError('')
    try {
      const fields = {
        fullName: fullName.trim(),
        roomNumber: roomNumber.trim(),
        dateOfBirth: dateOfBirth || null,
        admissionDate: admissionDate || null,
        notes,
        measurementIntervalDays: Number(measurementIntervalDays),
      }
      if (isEdit) {
        await updateResident(residentId, fields)
        setPendingConfirmation({
          title: 'Details updated',
          details: `${fields.fullName}, ${fields.roomNumber}`,
        })
        // Real history back, not a push/redirect to `/residents/:id`:
        // this form was opened from that exact resident page, so going
        // back returns there in one tap, and one more tap reaches the
        // list — instead of a stale edit form sitting in between.
        navigate(-1)
      } else {
        await addResident({ ...fields, createdByUid: authUser?.uid })
        setPendingConfirmation({
          title: 'Person added',
          details: `${fields.fullName}, ${fields.roomNumber}`,
        })
        // Same reasoning: this form was opened from the list, so back
        // returns to that same list entry.
        navigate(-1)
      }
    } catch {
      setError("That couldn't be saved. Check your connection and try again.")
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit person' : 'Add a person'} back />
      <form onSubmit={handleSubmit} className="space-y-5 p-4">
        <div className="space-y-1.5">
          <label htmlFor="fullName" className="block font-semibold text-ink">
            Name
          </label>
          <input
            id="fullName"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full min-h-[60px] rounded-xl border border-border px-4 text-ink"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="roomNumber" className="block font-semibold text-ink">
            Room number
          </label>
          <input
            id="roomNumber"
            required
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            className="w-full min-h-[60px] rounded-xl border border-border px-4 text-ink"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          className="min-h-[52px] w-full rounded-xl border border-border px-4 text-left font-semibold text-ink-muted"
        >
          {showMore ? 'Hide more details' : 'More details (optional)'}
        </button>

        {showMore && (
          <div className="space-y-5 rounded-xl border border-border p-4">
            <div className="space-y-1.5">
              <label htmlFor="dob" className="block font-semibold text-ink">
                Date of birth
              </label>
              <input
                id="dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full min-h-[60px] rounded-xl border border-border px-4 text-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admission" className="block font-semibold text-ink">
                Admission date
              </label>
              <input
                id="admission"
                type="date"
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
                className="w-full min-h-[60px] rounded-xl border border-border px-4 text-ink"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block font-semibold text-ink">How often to measure</span>
              <div className="flex gap-3">
                {MEASUREMENT_INTERVAL_OPTIONS.map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setMeasurementIntervalDays(days)}
                    className={`min-h-[52px] flex-1 rounded-xl border-2 font-semibold ${
                      Number(measurementIntervalDays) === days
                        ? 'border-accent text-accent'
                        : 'border-border text-ink-muted'
                    }`}
                  >
                    {INTERVAL_LABELS[days]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="notes" className="block font-semibold text-ink">
                Notes
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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

        <Button
          type="submit"
          disabled={saving || !fullName.trim() || !roomNumber.trim()}
        >
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </form>
    </div>
  )
}
