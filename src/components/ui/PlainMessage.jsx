/**
 * "No blank or loading-only screens" (PART 1, rule 8) — always show
 * plain text like "Loading your residents…" instead of an empty screen.
 */
export default function PlainMessage({ children }) {
  return (
    <div className="px-5 py-10 text-center text-[1.05rem] text-ink-muted">{children}</div>
  )
}
