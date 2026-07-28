import { useNavigate } from 'react-router-dom'
import { BackArrowIcon } from './icons'

/**
 * Installed PWA / standalone mode has no browser back button, so every
 * screen below the top level needs its own visible, labelled way back
 * (PART 1B). `to` overrides the default browser-style history back.
 */
export default function PageHeader({ title, back, to }) {
  const navigate = useNavigate()

  return (
    <header
      className="sticky top-0 z-10 flex items-center gap-2 border-b border-border bg-surface px-3 py-3"
      style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}
    >
      {back && (
        <button
          type="button"
          onClick={() => (to ? navigate(to) : navigate(-1))}
          className="flex items-center gap-1 rounded-lg py-2 pl-1 pr-3 min-h-[44px] text-accent font-semibold active:bg-surface-muted"
        >
          <BackArrowIcon className="h-6 w-6" />
          Back
        </button>
      )}
      <h1 className="min-w-0 flex-1 truncate text-[1.15rem] font-semibold text-ink">{title}</h1>
    </header>
  )
}
