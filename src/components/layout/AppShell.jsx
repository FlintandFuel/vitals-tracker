import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BottomBar from './BottomBar'
import { ScrollContainerProvider } from '../../contexts/ScrollContainerContext'
import DemoBanner from '../../demo/DemoBanner'

// Matches only the bare residents list ("/residents" or "/demo/residents"),
// which manages its own scroll restoration (PART 1B). Every other screen
// should start at the top — `<main>` isn't unmounted between routes (only
// the Outlet's content is), so its scrollTop otherwise leaks from
// whichever page was open before.
const RESIDENTS_LIST_PATH = /\/residents\/?$/

export default function AppShell() {
  const mainRef = useRef(null)
  const location = useLocation()

  useEffect(() => {
    const el = mainRef.current
    if (el && !RESIDENTS_LIST_PATH.test(location.pathname)) {
      el.scrollTop = 0
    }
  }, [location.pathname])

  return (
    // `h-dvh`, not `min-h-dvh`: a min-height lets this column grow past
    // one viewport when content is tall, which makes the *document*
    // scroll instead of `<main>` — breaking the sticky search header, the
    // fixed bottom bar, and scroll-position restoration all at once.
    // `min-h-0` on <main> lets a flex child actually shrink to fit and
    // hand overflow to its own `overflow-y-auto` (the standard flexbox
    // fix — otherwise a flex item's content size wins and overflows the
    // parent instead of scrolling internally).
    <div className="flex h-dvh flex-col bg-surface-muted">
      <DemoBanner />
      <main
        ref={mainRef}
        className="min-h-0 flex-1 overflow-y-auto"
        style={{
          paddingBottom: 'calc(64px + env(safe-area-inset-bottom) + 0.5rem)',
        }}
      >
        <ScrollContainerProvider value={mainRef}>
          <Outlet />
        </ScrollContainerProvider>
      </main>
      <BottomBar />
    </div>
  )
}
