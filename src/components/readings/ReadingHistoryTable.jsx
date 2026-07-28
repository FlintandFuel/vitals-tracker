import { formatDateTimeSAST } from '../../utils/dates'
import PlainMessage from '../ui/PlainMessage'

/** Plain reverse-chronological table below the graphs (PART 2, section 3). */
export default function ReadingHistoryTable({ readings }) {
  if (readings.length === 0) {
    return <PlainMessage>No measurements recorded yet.</PlainMessage>
  }

  const sorted = [...readings].sort((a, b) => b.takenAt - a.takenAt)

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-left text-[0.9rem]">
        <thead>
          <tr className="border-b border-border bg-surface-muted text-ink-muted">
            <th className="px-3 py-2 font-semibold">Date</th>
            <th className="px-3 py-2 font-semibold">Blood pressure</th>
            <th className="px-3 py-2 font-semibold">Pulse</th>
            <th className="px-3 py-2 font-semibold">Recorded by</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((reading) => (
            <tr key={reading.id} className="border-b border-border last:border-0">
              <td className="px-3 py-2 whitespace-nowrap text-ink">
                {formatDateTimeSAST(reading.takenAt)}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-ink">
                {reading.systolic}/{reading.diastolic}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-ink">{reading.pulse}</td>
              <td className="px-3 py-2 whitespace-nowrap text-ink-muted">
                {reading.recordedByName || '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
