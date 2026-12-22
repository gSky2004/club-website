import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'

export interface ActivityPoint {
  day: string
  minutes: number
}

/**
 * Weekly study minutes. Every chart has a tabular alternative for assistive technology
 * and for anyone who cannot read the visual encoding (docs/design-system.md §9).
 */
export function ActivityChart({ data, caption }: { data: ActivityPoint[]; caption: string }) {
  const total = data.reduce((sum, point) => sum + point.minutes, 0)

  return (
    <figure className="m-0 flex flex-col gap-2">
      <div className="h-36 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-line)" />
            <XAxis
              dataKey="day"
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
            <Bar dataKey="minutes" radius={[4, 4, 0, 0]} maxBarSize={28}>
              {data.map((point) => (
                <Cell
                  key={point.day}
                  fill={point.minutes === 0 ? 'var(--color-sunken)' : 'var(--color-primary)'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <figcaption className="text-caption text-subtle">
        {caption} · {Math.floor(total / 60)}h {total % 60}m this week
      </figcaption>

      <div className="sr-only">
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Minutes studied</th>
            </tr>
          </thead>
          <tbody>
            {data.map((point) => (
              <tr key={point.day}>
                <th scope="row">{point.day}</th>
                <td>{point.minutes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
