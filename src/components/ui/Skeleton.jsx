/**
 * Occupies exactly the space of the resident row it stands in for, so
 * nothing shifts once real data arrives (PART 1B, zero cumulative layout
 * shift).
 */
export default function ResidentRowSkeleton() {
  return (
    <div className="min-h-[88px] flex items-center gap-3 px-4 py-3 border-b border-border animate-pulse">
      <div className="flex-1 min-w-0 space-y-2">
        <div className="h-5 w-2/3 rounded bg-surface-muted" />
        <div className="h-4 w-1/3 rounded bg-surface-muted" />
      </div>
      <div className="h-7 w-24 rounded-full bg-surface-muted shrink-0" />
    </div>
  )
}
