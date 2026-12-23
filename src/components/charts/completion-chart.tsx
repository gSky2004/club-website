import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { CompletionPoint } from '@/types/administration'

/** Enrolment against completion over time, with a tabular alternative. */
export function CompletionChart({ data }: { data: CompletionPoint[] }) {
  return (
    <figure className="m-0 flex flex-col gap-2">
      <div className="h-56 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--color-subtle)', fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={34}
              allowDecimals={false}
              tick={{ fill: 'var(--color-subtle)', fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-raised)',
                border: '1px solid var(--color-line)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-ink)',
                fontSize: 13,
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: 12, color: 'var(--color-muted)', paddingTop: 8 }}
              iconType="plainline"
            />
            <Line
              type="monotone"
              dataKey="enrolled"
              name="Enrolments"
              stroke="var(--color-primary)"
              strokeWidth={2}
              dot={{ r: 3, strokeWidth: 0, fill: 'var(--color-primary)' }}
            />
            <Line
              type="monotone"
              dataKey="completed"
              name="Completions"
              stroke="var(--color-accent)"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={{ r: 3, strokeWidth: 0, fill: 'var(--color-accent)' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <figcaption className="text-caption text-subtle">
        Course enrolments and completions, by month, counted from enrolment and completion records.
      </figcaption>

      <div className="sr-only">
        <table>
          <caption>Course enrolments and completions by month</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Enrolments</th>
              <th scope="col">Completions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((point) => (
              <tr key={point.month}>
                <th scope="row">{point.month}</th>
                <td>{point.enrolled}</td>
                <td>{point.completed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
