import { useState } from 'react'
import { DownloadIcon, PrinterIcon } from '../components/Icons.jsx'
import Modal from '../components/Modal.jsx'
import { orderStatuses, productImages } from '../data/products.js'
import { formatPrice } from '../utils.js'
import { exportOrders } from './csv.js'
import { formatDate } from './format.js'

export function StatusBadge({ status }) {
  return <span className={`status status-${status.toLowerCase()}`}>{status}</span>
}

const piecesOf = (o) => (o.items?.length ? (o.items.length === 1 ? o.items[0].name : `${o.items[0].name} + ${o.items.length - 1} more`) : o.piece)

export function OrdersTable({ orders, onOpen, compact = false }) {
  if (!orders.length) return <p className="table-empty muted">No orders match.</p>
  return (
    <div className="table-wrap">
      <table className="admin-table orders-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Piece</th>
            {!compact && <th>Date</th>}
            <th>Status</th>
            <th className="num">Total</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o, i) => (
            <tr
              key={o.id}
              style={{ '--i': Math.min(i, 12) }}
              className="clickable"
              tabIndex={0}
              onClick={() => onOpen(o.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen(o.id))}
              aria-label={`Open order ${o.id}`}
            >
              <td className="mono">#{o.id}</td>
              <td>{o.customer}</td>
              <td>{piecesOf(o)}</td>
              {!compact && <td className="nowrap">{formatDate(o.createdAt)}</td>}
              <td>
                <StatusBadge status={o.status} />
              </td>
              <td className="num">{formatPrice(o.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function OrdersView({ orders, onOpen }) {
  const [filter, setFilter] = useState('All')
  const shown = orders.filter((o) => filter === 'All' || o.status === filter)
  return (
    <div className="admin-card">
      <div className="card-head">
        <div className="pill-row">
          {['All', ...orderStatuses].map((f) => (
            <button key={f} type="button" className={`pill pill-sm ${filter === f ? 'is-active' : ''}`} onClick={() => setFilter(f)}>
              {f} <span className="pill-count">{f === 'All' ? orders.length : orders.filter((o) => o.status === f).length}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-soft btn-sm" onClick={() => exportOrders(shown)} disabled={!shown.length}>
          <DownloadIcon width={14} height={14} /> Export CSV
        </button>
      </div>
      <OrdersTable orders={shown} onOpen={onOpen} />
    </div>
  )
}

// Details modal: customer, pieces, totals, status timeline and a printable invoice.
export function OrderDetails({ order, onClose, onStatus }) {
  const [saving, setSaving] = useState(false)
  const items = order?.items ?? []

  const changeStatus = async (status) => {
    setSaving(true)
    try {
      await onStatus(order.id, status)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={!!order} onClose={onClose} title={order ? `Order #${order.id}` : 'Order'} width={640}>
      {order && (
        <div className="order-details" id="invoice">
          <div className="invoice-brand print-only">
            <strong>Avion</strong>
            <span>21 New Bond Street, London · hello@avion.studio</span>
          </div>
          <div className="od-grid">
            <div>
              <span className="label">Customer</span>
              <p>{order.customer}</p>
              <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Your Avion order #${order.id}`)}`} className="od-link">
                {order.email}
              </a>
            </div>
            <div>
              <span className="label">Deliver to</span>
              <p>{order.address || '—'}</p>
            </div>
            <div>
              <span className="label">Placed</span>
              <p>{formatDate(order.createdAt, true)}</p>
            </div>
            <div className="no-print">
              <span className="label">Status</span>
              <select
                className={`status-select status-${order.status.toLowerCase()}`}
                value={order.status}
                disabled={saving}
                onChange={(e) => changeStatus(e.target.value)}
                aria-label="Order status"
              >
                {orderStatuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <table className="admin-table od-items">
            <thead>
              <tr>
                <th>Piece</th>
                <th className="num">Qty</th>
                <th className="num">Price</th>
                <th className="num">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>
                    <span className="cell-piece">
                      {productImages[it.imageKey] && <img src={productImages[it.imageKey]} alt="" />}
                      <strong>{it.name}</strong>
                    </span>
                  </td>
                  <td className="num">{it.qty}</td>
                  <td className="num">{formatPrice(it.price)}</td>
                  <td className="num">{formatPrice(it.price * it.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <dl className="od-totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatPrice(order.subtotal ?? order.total)}</dd>
            </div>
            {order.discount > 0 && (
              <div>
                <dt>Discount {order.promo ? `(${order.promo})` : ''}</dt>
                <dd>−{formatPrice(order.discount)}</dd>
              </div>
            )}
            <div>
              <dt>Delivery</dt>
              <dd>Complimentary</dd>
            </div>
            <div className="od-total">
              <dt>Total</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>

          <div className="no-print">
            <span className="label">Timeline</span>
            <ol className="timeline">
              {(order.history ?? []).map((h, i) => (
                <li key={i} className={`status-dot-${h.status.toLowerCase()}`}>
                  <strong>{h.status}</strong>
                  <span className="muted">{formatDate(h.at, true)}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="btn-row modal-actions no-print">
            <button type="button" className="btn btn-light" onClick={() => window.print()}>
              <PrinterIcon width={16} height={16} /> Print invoice
            </button>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
