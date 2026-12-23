import { useMemo } from 'react'
import { DownloadIcon } from '../components/Icons.jsx'
import { formatPrice } from '../utils.js'
import { downloadCsv, today } from './csv.js'
import { formatDate } from './format.js'

// Groups orders by email: who buys, how often and how much.
function customersFrom(orders) {
  const map = {}
  orders.forEach((o) => {
    const k = (o.email || o.customer).toLowerCase()
    const c = (map[k] ??= { key: k, name: o.customer, email: o.email ?? '', orders: 0, spent: 0, last: o.createdAt, first: o.createdAt })
    c.orders += 1
    c.spent += o.total
    if (o.createdAt > c.last) {
      c.last = o.createdAt
      c.name = o.customer
    }
    if (o.createdAt < c.first) c.first = o.createdAt
  })
  return Object.values(map).sort((a, b) => b.spent - a.spent)
}

export default function CustomersView({ orders, query, onShowOrders }) {
  const all = useMemo(() => customersFrom(orders), [orders])
  const q = query.trim().toLowerCase()
  const shown = all.filter((c) => !q || `${c.name} ${c.email}`.toLowerCase().includes(q))
  const initials = (name) =>
    name
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()

  const exportCsv = () =>
    downloadCsv(
      `avion-customers-${today()}.csv`,
      [
        { label: 'Name', value: (c) => c.name },
        { label: 'Email', value: (c) => c.email },
        { label: 'Orders', value: (c) => c.orders },
        { label: 'Total spent', value: (c) => c.spent },
        { label: 'First order', value: (c) => c.first?.slice(0, 10) },
        { label: 'Last order', value: (c) => c.last?.slice(0, 10) },
      ],
      shown,
    )

  return (
    <div className="admin-card">
      <div className="card-head">
        <h2>
          {shown.length} customer{shown.length === 1 ? '' : 's'}
        </h2>
        <button type="button" className="btn btn-soft btn-sm" onClick={exportCsv} disabled={!shown.length}>
          <DownloadIcon width={14} height={14} /> Export CSV
        </button>
      </div>
      {shown.length ? (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th className="num">Orders</th>
                <th className="num">Total spent</th>
                <th>Last order</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((c, i) => (
                <tr key={c.key} style={{ '--i': Math.min(i, 12) }}>
                  <td>
                    <span className="cell-person">
                      <span className="avatar avatar-sm">{initials(c.name)}</span>
                      <span>
                        <strong>{c.name}</strong>
                        <small className="muted">{c.email}</small>
                      </span>
                    </span>
                  </td>
                  <td className="num">{c.orders}</td>
                  <td className="num">{formatPrice(c.spent)}</td>
                  <td className="nowrap">{formatDate(c.last)}</td>
                  <td className="num">
                    <button type="button" className="text-btn" onClick={() => onShowOrders(c.email || c.name)}>
                      View orders
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="table-empty muted">No customers match.</p>
      )}
    </div>
  )
}
