import { useEffect } from 'react'

/**
 * "Nothing is ever ambiguous about whether it saved" (PART 1, rule 7):
 * a full-width green panel with a tick, shown for 3 seconds or until
 * tapped — never a small corner toast.
 */
export default function ConfirmationPanel({ title, details, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <button
      type="button"
      onClick={onDismiss}
      className="w-full rounded-xl bg-status-good-bg border-2 border-status-good px-5 py-4 text-left"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-status-good text-2xl font-bold text-white"
        >
          ✓
        </span>
        <div className="min-w-0">
          <p className="text-[1.05rem] font-semibold text-status-good">{title}</p>
          {details && <p className="text-[0.95rem] text-ink-muted break-words">{details}</p>}
        </div>
      </div>
    </button>
  )
}
