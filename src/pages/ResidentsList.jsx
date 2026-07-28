import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useResidentsService } from '../contexts/ResidentsServiceContext'
import { useScrollContainer } from '../contexts/ScrollContainerContext'
import { computeResidentStatus, sortResidents } from '../utils/residentStatus'
import { saveScrollPosition, getScrollPosition } from '../utils/scrollMemory'
import { takePendingConfirmation } from '../utils/pendingConfirmation'
import StatusPill from '../components/ui/StatusPill'
import PlainMessage from '../components/ui/PlainMessage'
import ResidentRowSkeleton from '../components/ui/Skeleton'
import ConfirmationPanel from '../components/ui/ConfirmationPanel'
import Button from '../components/ui/Button'

const SCROLL_KEY = 'residents-list'

export default function ResidentsList() {
  const { subscribeToResidents } = useResidentsService()
  const [residents, setResidents] = useState(undefined) // undefined = loading
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [confirmation, setConfirmation] = useState(() => takePendingConfirmation())
  const scrollContainer = useScrollContainer()

  useEffect(() => {
    return subscribeToResidents(
      { includeArchived: false },
      setResidents,
      () => setError("Couldn't load residents. Check your connection and try again."),
    )
  }, [subscribeToResidents])

  // Restore scroll once the real rows exist (not during the skeleton, when
  // there's nothing yet to scroll to), and remember it as the nurse scrolls
  // or navigates away to a resident's page (PART 1B). A fresh confirmation
  // (just added or archived someone) scrolls to top instead, so it's
  // visible rather than hidden above wherever the list was previously
  // scrolled to (PART 1, rule 7 — a save must never be ambiguous).
  useEffect(() => {
    const el = scrollContainer?.current
    if (!el || residents === undefined) return undefined
    const target = confirmation ? 0 : getScrollPosition(SCROLL_KEY)
    el.scrollTop = target
    saveScrollPosition(SCROLL_KEY, target)
    const handleScroll = () => saveScrollPosition(SCROLL_KEY, el.scrollTop)
    el.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      saveScrollPosition(SCROLL_KEY, el.scrollTop)
      el.removeEventListener('scroll', handleScroll)
    }
  }, [scrollContainer, residents, confirmation])

  const visible = useMemo(() => {
    if (!residents) return []
    const term = search.trim().toLowerCase()
    const filtered = term
      ? residents.filter(
          (r) =>
            r.fullNameLower.includes(term) || r.roomNumber.toLowerCase().includes(term),
        )
      : residents
    return sortResidents(filtered)
  }, [residents, search])

  return (
    <div className="flex flex-col">
      <div
        className="sticky top-0 z-10 border-b border-border bg-surface px-4 py-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}
      >
        <label htmlFor="resident-search" className="sr-only">
          Search by name or room
        </label>
        <input
          id="resident-search"
          type="search"
          placeholder="Search by name or room"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full min-h-[56px] rounded-xl border border-border px-4 text-ink"
        />
      </div>

      {confirmation && (
        <div className="p-4 pb-0">
          <ConfirmationPanel
            title={confirmation.title}
            details={confirmation.details}
            onDismiss={() => setConfirmation(null)}
          />
        </div>
      )}

      {error && (
        <p className="mx-4 mt-4 rounded-lg bg-status-overdue-bg px-4 py-3 font-semibold text-status-overdue">
          {error}
        </p>
      )}

      {residents === undefined && !error && (
        <div>
          {Array.from({ length: 6 }).map((_, i) => (
            <ResidentRowSkeleton key={i} />
          ))}
        </div>
      )}

      {residents !== undefined && residents.length === 0 && (
        <PlainMessage>No residents yet. Add the first person to get started.</PlainMessage>
      )}

      {residents !== undefined && residents.length > 0 && visible.length === 0 && (
        <PlainMessage>No one matches "{search}".</PlainMessage>
      )}

      <ul>
        {visible.map((resident) => {
          const { status, label, description } = computeResidentStatus(resident)
          return (
            <li key={resident.id} className="border-b border-border">
              <Link
                to={`${resident.id}`}
                className="flex min-h-[88px] items-center gap-3 px-4 py-3 active:bg-surface-muted"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-name font-semibold text-ink">
                    {resident.fullName}
                  </p>
                  <p className="text-[0.95rem] text-ink-muted">
                    {resident.roomNumber} &middot; {description}
                  </p>
                </div>
                <StatusPill status={status} label={label} />
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="p-4">
        <Button to="add">Add a person</Button>
      </div>
    </div>
  )
}
