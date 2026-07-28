import { NavLink } from 'react-router-dom'
import { ResidentsIcon, FilesIcon, SettingsIcon } from './icons'

// Relative, not `/residents` etc.: this bar is also mounted under /demo,
// and an absolute path would jump out of that tree onto the real
// (unauthenticated) routes.
const TABS = [
  { to: 'residents', label: 'Residents', Icon: ResidentsIcon },
  { to: 'files', label: 'Files', Icon: FilesIcon },
  { to: 'settings', label: 'Settings', Icon: SettingsIcon },
]

/**
 * The only navigation in the app: three fixed destinations, always
 * visible, always labelled (PART 1, rules 2 & 4). Padded for the home
 * indicator so nothing sits under it (PART 1B).
 */
export default function BottomBar() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-20 flex border-t border-border bg-surface"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {TABS.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center justify-center gap-1 py-2 min-h-[64px] ${
              isActive ? 'text-accent' : 'text-ink-muted'
            }`
          }
        >
          <Icon className="h-7 w-7" />
          <span className="text-[0.8rem] font-semibold">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export const BOTTOM_BAR_HEIGHT_PX = 64
