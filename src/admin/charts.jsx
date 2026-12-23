import { useEffect, useMemo, useRef, useState } from 'react'
import { formatPrice } from '../utils.js'

const DAY = 24 * 3600 * 1000
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

// Revenue per day for the last `days` days, oldest first.
function dailyRevenue(orders, days) {
  const end = new Date()
  end.setHours(0, 0, 0, 0)
  const buckets = []
  const index = {}
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(+end - i * DAY)
    index[dayKey(d)] = buckets.length
    buckets.push({ date: d, revenue: 0, orders: 0 })
  }
  orders.forEach((o) => {
    const i = index[dayKey(new Date(o.createdAt))]
    if (i !== undefined) {
      buckets[i].revenue += o.total
      buckets[i].orders += 1
    }
  })
  return buckets
}

function niceStep(max, ticks = 4) {
  const raw = Math.max(1, max) / ticks
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)
  return step
}

const compact = (v) => (v >= 10000 ? `£${Math.round(v / 1000)}K` : `£${v.toLocaleString('en-GB')}`)
const shortDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

// Column chart: one series, so no legend; hover shows the day's figures; a table view carries every value.
export function RevenueChart({ orders }) {
  const [days, setDays] = useState(30)
  const [showTable, setShowTable] = useState(false)
  const [hover, setHover] = useState(null)
  const wrapRef = useRef(null)
  const [width, setWidth] = useState(640)

  useEffect(() => {
    const node = wrapRef.current
    if (!node) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)))
    ro.observe(node)
    return () => ro.disconnect()
  }, [])

  const data = useMemo(() => dailyRevenue(orders, days), [orders, days])
  const total = data.reduce((s, d) => s + d.revenue, 0)
  const count = data.reduce((s, d) => s + d.orders, 0)

  const height = 220
  const pad = { top: 12, right: 8, bottom: 26, left: 52 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom
  const step = niceStep(Math.max(...data.map((d) => d.revenue)))
  const yMax = Math.max(step, Math.ceil(Math.max(...data.map((d) => d.revenue)) / step) * step)
  const ticks = Array.from({ length: Math.round(yMax / step) + 1 }, (_, i) => i * step)
  const band = plotW / data.length
  const barW = Math.min(24, Math.max(2, band - 2)) // capped at 24px, at least a 2px gap
  const y = (v) => pad.top + plotH - (v / yMax) * plotH
  const labelEvery = days <= 7 ? 1 : Math.ceil(data.length / Math.max(2, Math.floor(plotW / 70)))

  const columnPath = (x, top, w, bottom) => {
    const r = Math.min(4, w / 2, bottom - top)
    if (bottom - top < 0.5) return ''
    return `M${x},${bottom} V${top + r} Q${x},${top} ${x + r},${top} H${x + w - r} Q${x + w},${top} ${x + w},${top + r} V${bottom} Z`
  }

  const hovered = hover !== null ? data[hover] : null

  return (
    <div className="admin-card chart-card">
      <div className="card-head">
        <div>
          <h2>Revenue</h2>
          <p className="muted chart-sub">
            {formatPrice(total)} from {count} orders in the last {days} days
          </p>
        </div>
        <div className="pill-row">
          {[7, 30].map((d) => (
            <button key={d} type="button" className={`pill pill-sm ${days === d ? 'is-active' : ''}`} onClick={() => setDays(d)} aria-pressed={days === d}>
              {d} days
            </button>
          ))}
          <button type="button" className={`pill pill-sm ${showTable ? 'is-active' : ''}`} onClick={() => setShowTable((v) => !v)} aria-pressed={showTable}>
            Table
          </button>
        </div>
      </div>

      {showTable ? (
        <div className="table-wrap chart-table">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Day</th>
                <th className="num">Orders</th>
                <th className="num">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((d) => (
                <tr key={+d.date}>
                  <td>{shortDate(d.date)}</td>
                  <td className="num">{d.orders}</td>
                  <td className="num">{formatPrice(d.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chart-wrap" ref={wrapRef} onMouseLeave={() => setHover(null)}>
          <svg width={width} height={height} role="img" aria-label={`Daily revenue for the last ${days} days, total ${formatPrice(total)}`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} className="chart-grid" />
                <text x={pad.left - 8} y={y(t)} className="chart-axis" textAnchor="end" dominantBaseline="middle">
                  {compact(t)}
                </text>
              </g>
            ))}
            {data.map((d, i) => {
              const x = pad.left + i * band + (band - barW) / 2
              return (
                <g key={+d.date}>
                  <path d={columnPath(x, y(d.revenue), barW, y(0))} className={`chart-bar ${hover !== null && hover !== i ? 'is-dim' : ''}`} />
                  {(i % labelEvery === 0 || i === data.length - 1) && (
                    <text x={pad.left + i * band + band / 2} y={height - 8} className="chart-axis" textAnchor="middle">
                      {shortDate(d.date)}
                    </text>
                  )}
                  {/* hit target: the whole column band, taller than the mark */}
                  <rect x={pad.left + i * band} y={pad.top} width={band} height={plotH} fill="transparent" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={-1} />
                </g>
              )
            })}
          </svg>
          {hovered && (
            <div
              className="chart-tip"
              style={{
                left: Math.min(width - 150, Math.max(0, pad.left + hover * band + band / 2 - 70)),
                top: Math.max(0, y(hovered.revenue) - 64),
              }}
            >
              <strong>{shortDate(hovered.date)}</strong>
              <span>{formatPrice(hovered.revenue)}</span>
              <small>
                {hovered.orders} order{hovered.orders === 1 ? '' : 's'}
              </small>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Units sold per piece (last 30 days), as a ranked horizontal bar list.
export function TopSellers({ orders, products }) {
  const [now] = useState(() => Date.now())
  const rows = useMemo(() => {
    const since = now - 30 * DAY
    const map = {}
    orders
      .filter((o) => new Date(o.createdAt).getTime() >= since)
      .forEach((o) =>
        o.items.forEach((it) => {
          map[it.id] ??= { id: it.id, name: it.name, units: 0, revenue: 0 }
          map[it.id].units += it.qty
          map[it.id].revenue += it.qty * it.price
        }),
      )
    return Object.values(map)
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, 5)
      .map((r) => ({ ...r, image: products.find((p) => p.id === r.id)?.image }))
  }, [orders, products, now])

  const max = Math.max(1, ...rows.map((r) => r.units))

  return (
    <div className="admin-card top-card">
      <div className="card-head">
        <div>
          <h2>Top sellers</h2>
          <p className="muted chart-sub">Units sold, last 30 days</p>
        </div>
      </div>
      {rows.length ? (
        <ul className="top-list">
          {rows.map((r) => (
            <li key={r.id} title={`${r.name}: ${r.units} sold, ${formatPrice(r.revenue)}`}>
              {r.image && <img src={r.image} alt="" />}
              <div className="top-body">
                <div className="top-line">
                  <span>{r.name}</span>
                  <strong>{r.units}</strong>
                </div>
                <div className="top-track">
                  <span style={{ width: `${(r.units / max) * 100}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="table-empty muted">No sales in the last 30 days yet.</p>
      )}
    </div>
  )
}
