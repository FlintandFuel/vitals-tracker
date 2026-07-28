import { Link, useLocation } from 'react-router-dom'

/**
 * Plain-language, always visible — a demo must never be mistaken for the
 * real thing. Self-detects whether it's rendering under /demo, so any
 * screen can render it unconditionally (AppShell, and the full-screen
 * measurement entry screen which doesn't use AppShell) without needing a
 * prop threaded through from a dedicated demo layout route.
 */
export default function DemoBanner() {
  const location = useLocation()
  if (!location.pathname.startsWith('/demo')) return null

  return (
    <div className="flex items-center justify-between gap-3 bg-accent px-4 py-2 text-accent-contrast">
      <p className="text-[0.9rem] font-semibold">Demo — sample data, nothing is saved</p>
      <Link
        to="/sign-in"
        className="min-h-[36px] shrink-0 rounded-lg bg-white/15 px-3 py-1.5 text-[0.85rem] font-semibold"
      >
        Exit demo
      </Link>
    </div>
  )
}
