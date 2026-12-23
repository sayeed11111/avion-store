import { Link } from 'react-router-dom'
import CountUp from '../components/CountUp.jsx'
import { BagIcon, CardIcon, DatabaseIcon, TruckIcon } from '../components/Icons.jsx'
import { formatPrice } from '../utils.js'
import { RevenueChart, TopSellers } from './charts.jsx'
import { OrdersTable } from './OrdersView.jsx'
import { useState } from 'react'
import { orderStatuses } from '../data/products.js'

const DAY = 24 * 3600 * 1000

function change(now, before) {
  if (!before) return null
  return ((now - before) / before) * 100
}

export default function Overview({ orders, allOrders, products, onOpenOrder, onManage }) {
  const [filter, setFilter] = useState('All')
  const [t] = useState(() => Date.now())
  const last30 = allOrders.filter((o) => t - new Date(o.createdAt) < 30 * DAY)
  const prev30 = allOrders.filter((o) => t - new Date(o.createdAt) >= 30 * DAY && t - new Date(o.createdAt) < 60 * DAY)
  const revenue = last30.reduce((s, o) => s + o.total, 0)
  const prevRevenue = prev30.reduce((s, o) => s + o.total, 0)
  const avg = last30.length ? Math.round(revenue / last30.length) : 0
  const prevAvg = prev30.length ? prevRevenue / prev30.length : 0
  const open = allOrders.filter((o) => o.status !== 'Delivered').length
  const processing = allOrders.filter((o) => o.status === 'Processing').length
  const low = products.filter((p) => p.stock <= 5)
  const shown = orders.filter((o) => filter === 'All' || o.status === filter).slice(0, 6)

  const delta = (v) => (v === null ? 'new' : `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}% vs prev. 30 days`)
  const revChange = change(revenue, prevRevenue)
  const avgChange = change(avg, prevAvg)

  const stats = [
    { label: 'Revenue, 30 days', value: <CountUp to={revenue} prefix="£" />, note: delta(revChange), icon: CardIcon, tone: revChange >= 0 ? 'up' : 'down' },
    { label: 'Open orders', value: <CountUp to={open} />, note: `${processing} to pack`, icon: TruckIcon },
    { label: 'Avg. order value', value: <CountUp to={avg} prefix="£" />, note: delta(avgChange), icon: BagIcon, tone: avgChange >= 0 ? 'up' : 'down' },
    { label: 'Low kiln stock', value: <CountUp to={low.length} />, note: low.length ? 'Reorder soon' : 'All good', icon: DatabaseIcon, tone: low.length ? 'warn' : '' },
  ]

  return (
    <>
      <section className="stat-grid">
        {stats.map((s, i) => (
          <div key={s.label} className="admin-card stat" style={{ '--i': i }}>
            <div className="stat-top">
              <span>{s.label}</span>
              <s.icon width={16} height={16} />
            </div>
            <div className="stat-bottom">
              <strong>{s.value}</strong>
              <small className={`stat-note ${s.tone ?? ''}`}>{s.note}</small>
            </div>
          </div>
        ))}
      </section>

      <section className="admin-split charts-row">
        <RevenueChart orders={allOrders} />
        <TopSellers orders={allOrders} products={products} />
      </section>

      <section className="admin-split">
        <div className="admin-card orders-card">
          <div className="card-head">
            <h2>Recent studio orders</h2>
            <div className="pill-row">
              {['All', ...orderStatuses].map((f) => (
                <button key={f} type="button" className={`pill pill-sm ${filter === f ? 'is-active' : ''}`} onClick={() => setFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <OrdersTable orders={shown} onOpen={onOpenOrder} compact />
        </div>

        <div className="admin-card stock-card">
          <div className="card-head">
            <h2>Atelier stock</h2>
            <button type="button" className="text-btn" onClick={onManage}>
              Manage
            </button>
          </div>
          <ul className="stock-list">
            {[...products]
              .sort((a, b) => a.stock - b.stock)
              .slice(0, 4)
              .map((p) => (
                <li key={p.id}>
                  <Link to={`/product/${p.id}`} className="stock-item">
                    <img src={p.image} alt="" />
                    <span>
                      <strong>{p.name}</strong>
                      <small className={p.stock <= 3 ? 'warn' : ''}>
                        {p.stock <= 0 ? 'Out of stock' : p.stock <= 3 ? `${p.stock} left — restock` : `${p.stock} in stock`}
                      </small>
                    </span>
                    <em>{formatPrice(p.price)}</em>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </>
  )
}
