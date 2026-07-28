import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useResidentsService } from '../contexts/ResidentsServiceContext'
import { useReadingsService } from '../contexts/ReadingsServiceContext'
import { useAuth } from '../contexts/AuthContext'
import { computeResidentStatus } from '../utils/residentStatus'
import { formatDateSAST, toDate } from '../utils/dates'
import { takePendingConfirmation, setPendingConfirmation } from '../utils/pendingConfirmation'
import PageHeader from '../components/layout/PageHeader'
import StatusPill from '../components/ui/StatusPill'
import Button from '../components/ui/Button'
import ConfirmationPanel from '../components/ui/ConfirmationPanel'
import PlainMessage from '../components/ui/PlainMessage'
import ReadingHistoryTable from '../components/readings/ReadingHistoryTable'

// Code-split: Recharts only loads once someone actually views a
// resident's graphs (PART 1B), not on the resident list or entry screen.
const TrendCharts = lazy(() => import('../components/charts/TrendCharts'))

const INTERVAL_LABELS = { 7: 'Every week', 14: 'Every two weeks' }

const DATE_RANGES = [
  { key: '3m', label: '3 months', days: 92 },
  { key: '1y', label: '1 year', days: 366 },
  { key: 'all', label: 'All', days: null },
]

export default function ResidentPage() {
  const { residentId } = useParams()
  const { subscribeToResident, archiveResident, restoreResident } = useResidentsService()
  const { subscribeToReadings } = useReadingsService()
  const { isManager } = useAuth()
  const navigate = useNavigate()

  const [resident, setResident] = useState(undefined)
  const [readings, setReadings] = useState(undefined)
  const [range, setRange] = useState('3m')
  const [confirmingArchive, setConfirmingArchive] = useState(false)
  const [confirmation, setConfirmation] = useState(() => takePendingConfirmation())

  useEffect(() => {
    return subscribeToResident(residentId, setResident)
  }, [subscribeToResident, residentId])

  useEffect(() => {
    return subscribeToReadings(residentId, setReadings)
  }, [subscribeToReadings, residentId])

  const readingsWithDates = useMemo(
    () => (readings || []).map((r) => ({ ...r, takenAt: toDate(r.takenAt) })),
    [readings],
  )

  const visibleReadings = useMemo(() => {
    const rangeDef = DATE_RANGES.find((r) => r.key === range)
    if (!rangeDef.days) return readingsWithDates
    const cutoff = Date.now() - rangeDef.days * 24 * 60 * 60 * 1000
    return readingsWithDates.filter((r) => r.takenAt.getTime() >= cutoff)
  }, [readingsWithDates, range])

  async function handleArchive() {
    await archiveResident(residentId)
    setPendingConfirmation({ title: 'Person archived', details: resident?.fullName })
    // Real history back: archiving doesn't push a route, so this pops the
    // same entry that brought us here from the list — one tap, no detour.
    navigate(-1)
  }

  async function handleRestore() {
    await restoreResident(residentId)
    setConfirmation({ title: 'Person restored', details: resident?.fullName })
  }

  if (resident === undefined) {
    return (
      <div>
        <PageHeader title="Loading…" back />
        <PlainMessage>Loading this person's details…</PlainMessage>
      </div>
    )
  }

  if (resident === null) {
    return (
      <div>
        <PageHeader title="Not found" back />
        <PlainMessage>This person couldn't be found.</PlainMessage>
      </div>
    )
  }

  const { status, label, description } = computeResidentStatus(resident)
  const hasMoreDetails = resident.dateOfBirth || resident.admissionDate || resident.notes

  return (
    <div>
      <PageHeader title={resident.fullName} back />

      <div className="space-y-5 p-4">
        {confirmation && (
          <ConfirmationPanel
            title={confirmation.title}
            details={confirmation.details}
            onDismiss={() => setConfirmation(null)}
          />
        )}

        <div>
          <p className="text-name font-semibold text-ink">{resident.fullName}</p>
          <p className="text-[1rem] text-ink-muted">{resident.roomNumber}</p>
          <div className="mt-2 flex items-center gap-2">
            <StatusPill status={status} label={label} />
            <span className="text-[0.9rem] text-ink-muted">{description}</span>
          </div>
        </div>

        {resident.status === 'archived' && (
          <p className="rounded-lg bg-surface-muted px-4 py-3 font-semibold text-ink-muted">
            This person is archived.
          </p>
        )}

        {resident.status === 'active' && (
          <Button to="record">Record measurement</Button>
        )}

        <div>
          <div className="flex gap-2">
            {DATE_RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={`min-h-[48px] flex-1 rounded-xl border-2 text-[0.9rem] font-semibold ${
                  range === r.key ? 'border-accent text-accent' : 'border-border text-ink-muted'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="mt-3">
            {readings === undefined ? (
              <PlainMessage>Loading measurements…</PlainMessage>
            ) : (
              <Suspense fallback={<PlainMessage>Loading the graphs…</PlainMessage>}>
                <TrendCharts readings={visibleReadings} />
              </Suspense>
            )}
          </div>
        </div>

        <div>
          <p className="mb-2 font-semibold text-ink">Measurements</p>
          {readings === undefined ? (
            <PlainMessage>Loading measurements…</PlainMessage>
          ) : (
            <ReadingHistoryTable readings={visibleReadings} />
          )}
        </div>

        {hasMoreDetails && (
          <div className="space-y-2 rounded-xl border border-border p-4">
            <p className="font-semibold text-ink">More details</p>
            {resident.dateOfBirth && (
              <p className="text-ink-muted">Date of birth: {formatDateSAST(new Date(resident.dateOfBirth))}</p>
            )}
            {resident.admissionDate && (
              <p className="text-ink-muted">Admitted: {formatDateSAST(new Date(resident.admissionDate))}</p>
            )}
            {resident.notes && <p className="text-ink-muted">Notes: {resident.notes}</p>}
            <p className="text-ink-muted">
              Measured {INTERVAL_LABELS[resident.measurementIntervalDays] || 'Every week'}
            </p>
          </div>
        )}

        <div className="space-y-3">
          <Button variant="secondary" to="edit" className="w-full">
            Edit details
          </Button>

          {isManager && resident.status === 'active' && !confirmingArchive && (
            <Button
              variant="secondary"
              onClick={() => setConfirmingArchive(true)}
              className="w-full"
            >
              Archive this person
            </Button>
          )}

          {isManager && confirmingArchive && (
            <div className="space-y-3 rounded-xl border border-status-overdue p-4">
              <p className="font-semibold text-ink">
                Archive {resident.fullName}? They'll be hidden from the main list. Their
                history is kept and reachable from Settings.
              </p>
              <div className="flex gap-3">
                <Button variant="danger" onClick={handleArchive} className="flex-1">
                  Yes, archive
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setConfirmingArchive(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {isManager && resident.status === 'archived' && (
            <Button variant="secondary" onClick={handleRestore} className="w-full">
              Restore this person
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
