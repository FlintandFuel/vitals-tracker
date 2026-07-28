import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { GRAPHS } from '../../config/measurements'
import { formatDateSAST, formatDateTimeSAST } from '../../utils/dates'
import PlainMessage from '../ui/PlainMessage'

// Downsample above ~200 points (PART 1B) rather than rendering every
// reading a resident has ever had.
const MAX_POINTS = 200

function downsample(points) {
  if (points.length <= MAX_POINTS) return points
  const step = Math.ceil(points.length / MAX_POINTS)
  return points.filter((_, i) => i % step === 0)
}

function TooltipContent({ active, payload, series }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-[0.9rem] shadow">
      <p className="font-semibold text-ink">{formatDateTimeSAST(point.takenAt)}</p>
      {series.map((s) => (
        <p key={s.key} style={{ color: s.color }}>
          {s.shortLabel}: {point[s.key]}
          {s.unit ? ` ${s.unit}` : ''}
        </p>
      ))}
    </div>
  )
}

function Chart({ graph, points }) {
  if (points.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface">
        <p className="px-4 pt-4 font-semibold text-ink">{graph.title}</p>
        <PlainMessage>No measurements recorded yet.</PlainMessage>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="mb-3 font-semibold text-ink">{graph.title}</p>
      {/* Recharts' ResponsiveContainer collapses to zero height without an
          explicit parent height (PART 1B) — 220px set here directly. */}
      <div style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="takenAt"
              tickFormatter={(ms) => formatDateSAST(new Date(ms), { day: 'numeric', month: 'short', year: undefined })}
              tick={{ fontSize: 12 }}
              minTickGap={24}
            />
            <YAxis tick={{ fontSize: 12 }} width={36} />
            <Tooltip content={<TooltipContent series={graph.series} />} />
            {graph.series.map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                stroke={s.color}
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 0, fill: s.color }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {graph.series.map((s) => (
          <span key={s.key} className="flex items-center gap-2 text-[0.9rem] text-ink-muted">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: s.color }}
              aria-hidden="true"
            />
            {s.shortLabel}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Both graphs (PART 2, section 3), derived entirely from the GRAPHS
 * config so a future measurement needs no new chart code. */
export default function TrendCharts({ readings }) {
  const points = downsample(
    [...readings]
      .sort((a, b) => a.takenAt - b.takenAt)
      .map((r) => ({
        takenAt: r.takenAt instanceof Date ? r.takenAt.getTime() : r.takenAt,
        systolic: r.systolic,
        diastolic: r.diastolic,
        pulse: r.pulse,
      })),
  )

  return (
    <div className="space-y-4">
      {GRAPHS.map((graph) => (
        <Chart key={graph.key} graph={graph} points={points} />
      ))}
    </div>
  )
}
