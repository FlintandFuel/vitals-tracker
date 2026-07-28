const STYLES = {
  good: 'bg-status-good-bg text-status-good',
  due: 'bg-status-due-bg text-status-due',
  overdue: 'bg-status-overdue-bg text-status-overdue',
}

// A shape accompanies each colour so status is never colour-only
// (PART 1, rule 6): a filled dot for overdue, a ring for due, a check for
// good — distinguishable even to someone who can't perceive the colour.
const SHAPES = {
  good: '✓',
  due: '◐',
  overdue: '●',
}

/** Status is always colour + word (PART 1, rule 6 & PART 2, section 1). */
export default function StatusPill({ status, label }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.85rem] font-semibold whitespace-nowrap ${STYLES[status]}`}
    >
      <span aria-hidden="true">{SHAPES[status]}</span>
      {label}
    </span>
  )
}
