const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
]

/**
 * The in-app keypad, not the device keyboard (PART 2, section 2): fixed
 * to the bottom half of the entry screen, at least 72px keys, so the
 * whole record-a-measurement flow never triggers the OS keyboard's
 * resize/zoom/scroll-jump problems (PART 1B).
 */
export default function NumberKeypad({ onDigit, onDelete, onNext, nextLabel, nextDisabled }) {
  return (
    <div className="grid grid-cols-3 gap-2 bg-surface p-2">
      {ROWS.flat().map((digit) => (
        <button
          key={digit}
          type="button"
          onClick={() => onDigit(digit)}
          className="min-h-[72px] rounded-xl bg-surface-muted text-[1.5rem] font-semibold text-ink active:bg-border"
        >
          {digit}
        </button>
      ))}

      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete"
        className="min-h-[72px] rounded-xl bg-surface-muted text-[1.1rem] font-semibold text-ink-muted active:bg-border"
      >
        Delete
      </button>
      <button
        type="button"
        onClick={() => onDigit('0')}
        className="min-h-[72px] rounded-xl bg-surface-muted text-[1.5rem] font-semibold text-ink active:bg-border"
      >
        0
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="min-h-[72px] rounded-xl bg-accent text-[1.1rem] font-semibold text-accent-contrast disabled:opacity-40"
      >
        {nextLabel}
      </button>
    </div>
  )
}
