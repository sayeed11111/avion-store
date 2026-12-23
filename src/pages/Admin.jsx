import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CountUp from '../components/CountUp.jsx'
import {
  BoxIcon,
  CardIcon,
  CloseIcon,
  DatabaseIcon,
  GridIcon,
  BookIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
  StoreIcon,
  TrashIcon,
  TruckIcon,
  BagIcon,
  LogoutIcon,
} from '../components/Icons.jsx'
import Modal from '../components/Modal.jsx'
import QtyStepper from '../components/QtyStepper.jsx'
import { ScrollToTop } from '../components/StoreLayout.jsx'
import AdminLogin from '../admin/AdminLogin.jsx'
import { isSignedIn, signOut } from '../admin/auth.js'
import { orderStatuses } from '../data/orders.js'
import { categories, categoryLabel, designers, productImages, productTypes } from '../data/products.js'
import { useStore } from '../store/context.js'
import { formatPrice } from '../utils.js'

const views = [
  { id: 'overview', label: 'Overview', icon: GridIcon },
  { id: 'orders', label: 'Orders', icon: BoxIcon },
  { id: 'catalog', label: 'Catalog', icon: BookIcon },
]

const titles = { overview: 'Studio Overview', orders: 'Orders', catalog: 'Catalog' }

// The panel only renders after the studio password is entered.
export default function Admin() {
  const [signedIn, setSignedIn] = useState(isSignedIn)
  const { notify } = useStore()

  if (!signedIn) return <AdminLogin onSuccess={() => setSignedIn(true)} />

  return (
    <AdminPanel
      onLogout={() => {
        signOut()
        setSignedIn(false)
        notify('Signed out of the studio panel')
      }}
    />
  )
}

function AdminPanel({ onLogout }) {
  const { orders, products } = useStore()
  const [params, setParams] = useSearchParams()
  const view = views.some((v) => v.id === params.get('view')) ? params.get('view') : 'overview'
  const [query, setQuery] = useState('')
  const [newOpen, setNewOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)

  const go = (id) => {
    setParams(id === 'overview' ? {} : { view: id })
    setNavOpen(false)
  }

  const q = query.trim().toLowerCase()
  const matchOrder = (o) => !q || [o.id, o.customer, o.piece, o.status].join(' ').toLowerCase().includes(q)
  const matchProduct = (p) => !q || [p.id, p.name, p.material].join(' ').toLowerCase().includes(q)

  return (
    <div className="admin">
      <ScrollToTop />
      <aside className={`admin-side ${navOpen ? 'is-open' : ''}`}>
        <div className="admin-brand">
          <Link to="/" className="logo">
            Avion
          </Link>
          <span className="tag">Studio</span>
          <button type="button" className="icon-btn admin-menu" onClick={() => setNavOpen((v) => !v)} aria-label="Toggle menu">
            {navOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
        <nav className="admin-nav">
          {views.map((v) => (
            <button key={v.id} type="button" className={view === v.id ? 'is-active' : ''} onClick={() => go(v.id)}>
              <v.icon width={16} height={16} />
              {v.label}
              {v.id === 'orders' && <span className="nav-count">{orders.filter((o) => o.status === 'Processing').length}</span>}
            </button>
          ))}
          <Link to="/">
            <StoreIcon width={16} height={16} />
            View storefront
          </Link>
          <button type="button" className="nav-logout" onClick={onLogout}>
            <LogoutIcon width={16} height={16} />
            Sign out
          </button>
        </nav>
        <div className="admin-user">
          <span className="avatar">DK</span>
          <div>
            <strong>Dilnoza Karimova</strong>
            <small>Studio Manager</small>
          </div>
          <button type="button" className="icon-btn logout-btn" onClick={onLogout} aria-label="Sign out" title="Sign out">
            <LogoutIcon width={16} height={16} />
          </button>
        </div>
      </aside>

      <main className="admin-main page" key={view}>
        <header className="admin-top">
          <h1>{titles[view]}</h1>
          <div className="admin-tools">
            <label className="field admin-search">
              <SearchIcon width={16} height={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search orders or SKU…" aria-label="Search orders or SKU" />
              {query && (
                <button type="button" className="clear-x" onClick={() => setQuery('')} aria-label="Clear search">
                  <CloseIcon width={14} height={14} />
                </button>
              )}
            </label>
            <button type="button" className="btn btn-primary" onClick={() => setNewOpen(true)}>
              <PlusIcon width={16} height={16} /> New piece
            </button>
          </div>
        </header>

        {view === 'overview' && <Overview orders={orders.filter(matchOrder)} allOrders={orders} products={products} onManage={() => go('catalog')} />}
        {view === 'orders' && <OrdersView orders={orders.filter(matchOrder)} />}
        {view === 'catalog' && <CatalogView products={products.filter(matchProduct)} onNew={() => setNewOpen(true)} />}
      </main>

      <NewPieceModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  )
}

function Overview({ orders, allOrders, products, onManage }) {
  const [filter, setFilter] = useState('All')
  const placed = allOrders.filter((o) => !/^AV-10(8\d|9[0-4])$/.test(o.id))
  const placedTotal = placed.reduce((s, o) => s + o.total, 0)
  const revenue = 48920 + placedTotal
  const open = 29 + allOrders.filter((o) => o.status !== 'Delivered').length
  const dueToday = allOrders.filter((o) => o.status === 'Processing').length + 3
  const avg = Math.round(revenue / (157 + placed.length))
  const low = products.filter((p) => p.stock <= 5)
  const shown = orders.filter((o) => filter === 'All' || o.status === filter).slice(0, 6)

  const stats = [
    { label: 'Monthly revenue', value: <CountUp to={revenue} prefix="£" />, note: '+12.4%', icon: CardIcon, tone: 'up' },
    { label: 'Open orders', value: <CountUp to={open} />, note: `${dueToday} due today`, icon: TruckIcon },
    { label: 'Avg. order value', value: <CountUp to={avg} prefix="£" />, note: '+4.1%', icon: BagIcon, tone: 'up' },
    { label: 'Low kiln stock', value: <CountUp to={low.length} />, note: 'Reorder soon', icon: DatabaseIcon, tone: 'warn' },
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
          <OrdersTable orders={shown} />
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

function StatusBadge({ status }) {
  return <span className={`status status-${status.toLowerCase()}`}>{status}</span>
}

function OrdersTable({ orders, editable = false }) {
  const { setOrderStatus, notify } = useStore()
  if (!orders.length) return <p className="table-empty muted">No orders match.</p>
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Piece</th>
            <th>Status</th>
            <th className="num">Total</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o, i) => (
            <tr key={o.id} style={{ '--i': i }}>
              <td className="mono">#{o.id}</td>
              <td>{o.customer}</td>
              <td>{o.piece}</td>
              <td>
                {editable ? (
                  <select
                    className={`status-select status-${o.status.toLowerCase()}`}
                    value={o.status}
                    aria-label={`Status of order ${o.id}`}
                    onChange={(e) => {
                      setOrderStatus(o.id, e.target.value)
                      notify(`Order #${o.id} marked ${e.target.value.toLowerCase()}`)
                    }}
                  >
                    {orderStatuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  <StatusBadge status={o.status} />
                )}
              </td>
              <td className="num">{formatPrice(o.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function OrdersView({ orders }) {
  const [filter, setFilter] = useState('All')
  const shown = orders.filter((o) => filter === 'All' || o.status === filter)
  return (
    <div className="admin-card">
      <div className="card-head">
        <h2>All orders</h2>
        <div className="pill-row">
          {['All', ...orderStatuses].map((f) => (
            <button key={f} type="button" className={`pill pill-sm ${filter === f ? 'is-active' : ''}`} onClick={() => setFilter(f)}>
              {f} <span className="pill-count">{f === 'All' ? orders.length : orders.filter((o) => o.status === f).length}</span>
            </button>
          ))}
        </div>
      </div>
      <OrdersTable orders={shown} editable />
    </div>
  )
}

function CatalogView({ products, onNew }) {
  const { setStock, removeProduct, notify } = useStore()
  const [confirm, setConfirm] = useState(null)
  return (
    <div className="admin-card">
      <div className="card-head">
        <h2>{products.length} pieces</h2>
        <button type="button" className="btn btn-soft btn-sm" onClick={onNew}>
          <PlusIcon width={14} height={14} /> Add piece
        </button>
      </div>
      <div className="table-wrap">
        <table className="admin-table catalog-table">
          <thead>
            <tr>
              <th>Piece</th>
              <th>Category</th>
              <th className="num">Price</th>
              <th>Stock</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.id} style={{ '--i': i }}>
                <td>
                  <Link to={`/product/${p.id}`} className="cell-piece">
                    <img src={p.image} alt="" />
                    <span>
                      <strong>{p.name}</strong>
                      <small className="muted">{p.material}</small>
                    </span>
                  </Link>
                </td>
                <td>{categoryLabel(p)}</td>
                <td className="num">{formatPrice(p.price)}</td>
                <td>
                  <QtyStepper value={p.stock} min={0} max={999} onChange={(v) => setStock(p.id, v)} label={`Stock of ${p.name}`} />
                </td>
                <td className="num">
                  <button type="button" className="icon-btn danger" onClick={() => setConfirm(p)} aria-label={`Delete ${p.name}`}>
                    <TrashIcon width={16} height={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Remove piece?" width={420}>
        <p className="muted">
          {confirm?.name} will disappear from the storefront and from shoppers&apos; bags. You can add it again later from “New piece”.
        </p>
        <div className="btn-row modal-actions">
          <button type="button" className="btn btn-light" onClick={() => setConfirm(null)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              removeProduct(confirm.id)
              notify(`${confirm.name} removed`)
              setConfirm(null)
            }}
          >
            Remove
          </button>
        </div>
      </Modal>
    </div>
  )
}

const imageChoices = Object.entries(productImages)
const emptyForm = { name: '', price: '', category: 'ceramics', type: 'homeware', designer: designers[0], stock: '10', image: imageChoices[0][0], description: '' }

function NewPieceModal({ open, onClose }) {
  const { addProduct, products, notify } = useStore()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const slug = useMemo(
    () =>
      form.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
    [form.name],
  )

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: false }))
  }

  const submit = (e) => {
    e.preventDefault()
    const price = Number(form.price)
    const next = {
      name: form.name.trim().length < 3 || products.some((p) => p.id === slug),
      price: !(price > 0),
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    addProduct({
      id: slug,
      name: form.name.trim(),
      price,
      image: productImages[form.image],
      categories: [form.category],
      type: form.type,
      designer: form.designer,
      material: 'Studio edition',
      short: form.description.trim() || 'New studio edition.',
      description: form.description.trim() || 'A new piece from the Avion studio, made in a small numbered batch.',
      dims: { height: '—', width: '—', depth: '—' },
      stock: Math.max(0, Number(form.stock) || 0),
      added: Date.now(),
      popularity: 50,
    })
    notify(`${form.name.trim()} is now live in the store`, 'success')
    setForm(emptyForm)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="New piece" width={560}>
      <form className="stack-form" onSubmit={submit} noValidate>
        <label>
          <span className="label">Name</span>
          <div className={`field ${errors.name ? 'is-invalid' : ''}`}>
            <input value={form.name} onChange={update('name')} placeholder="e.g. The Linen Stool" />
          </div>
          {errors.name && <p className="form-error">Use at least 3 letters and a name that is not taken.</p>}
        </label>
        <div className="form-row">
          <label>
            <span className="label">Price (£)</span>
            <div className={`field ${errors.price ? 'is-invalid' : ''}`}>
              <input type="number" min="1" value={form.price} onChange={update('price')} placeholder="250" />
            </div>
          </label>
          <label>
            <span className="label">Stock</span>
            <div className="field">
              <input type="number" min="0" value={form.stock} onChange={update('stock')} />
            </div>
          </label>
        </div>
        <div className="form-row">
          <label>
            <span className="label">Category</span>
            <div className="field">
              <select value={form.category} onChange={update('category')}>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </label>
          <label>
            <span className="label">Type</span>
            <div className="field">
              <select value={form.type} onChange={update('type')}>
                {productTypes.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </label>
        </div>
        <fieldset className="image-pick">
          <legend className="label">Photo</legend>
          <div className="image-options">
            {imageChoices.map(([key, src]) => (
              <label key={key} className={form.image === key ? 'is-active' : ''}>
                <input type="radio" name="image" value={key} checked={form.image === key} onChange={update('image')} className="sr-only" />
                <img src={src} alt={key} />
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          <span className="label">Short description</span>
          <div className="field field-area">
            <textarea rows={2} value={form.description} onChange={update('description')} placeholder="What makes it special?" />
          </div>
        </label>
        <button className="btn btn-primary btn-block">Publish piece</button>
      </form>
    </Modal>
  )
}
