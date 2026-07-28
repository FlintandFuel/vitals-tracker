import { Link } from 'react-router-dom'

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold text-center select-none transition-colors disabled:opacity-50 disabled:pointer-events-none min-h-[60px]'

const VARIANTS = {
  // One primary button per screen (PART 1, rule 5): full width, accent
  // colour, plain-language verb.
  primary: 'w-full bg-accent text-accent-contrast text-[1.1rem] px-6 active:bg-accent-dark',
  // Secondary actions are visibly smaller and greyer.
  secondary:
    'bg-surface text-ink-muted text-[0.95rem] px-5 border border-border active:bg-surface-muted',
  danger: 'bg-surface text-status-overdue text-[0.95rem] px-5 border border-status-overdue active:bg-status-overdue-bg',
}

/** Renders a <Link> when `to` is given, otherwise a <button>. */
export default function Button({
  variant = 'primary',
  to,
  className = '',
  children,
  ...rest
}) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  )
}
