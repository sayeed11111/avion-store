import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AdminLogin from '../admin/AdminLogin.jsx'
import CatalogView, { ProductForm } from '../admin/CatalogView.jsx'
import CustomersView from '../admin/CustomersView.jsx'
import MessagesView from '../admin/MessagesView.jsx'
import OrdersView, { OrderDetails } from '../admin/OrdersView.jsx'
import Overview from '../admin/Overview.jsx'
import PromosView from '../admin/PromosView.jsx'
import { clearToken, getToken } from '../admin/session.js'
import { useAdminData } from '../admin/useAdminData.js'
import {
  BookIcon,
  BoxIcon,
  CloseIcon,
  GridIcon,
  InboxIcon,
  LogoutIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
  StoreIcon,
  TagIcon,
  UsersIcon,
} from '../components/Icons.jsx'
import { ScrollToTop } from '../components/StoreLayout.jsx'
import { useStore } from '../store/context.js'

const views = [
  { id: 'overview', label: 'Overview', icon: GridIcon, title: 'Studio Overview' },
  { id: 'orders', label: 'Orders', icon: BoxIcon, title: 'Orders' },
  { id: 'customers', label: 'Customers', icon: UsersIcon, title: 'Customers' },
  { id: 'messages', label: 'Messages', icon: InboxIcon, title: 'Messages' },
  { id: 'catalog', label: 'Catalog', icon: BookIcon, title: 'Catalog' },
  { id: 'promos', label: 'Promo codes', icon: TagIcon, title: 'Promo codes' },
]

// The panel only renders after the server accepts the studio password.
export default function Admin() {
  const [token, setToken] = useState(getToken)
  const { notify } = useStore()

  const signOut = useCallback(
    (message = 'Signed out of the studio panel') => {
      clearToken()
      setToken(null)
      notify(message)
    },
    [notify],
  )
  const expired = useCallback(() => signOut('Your session ended — please sign in again'), [signOut])

  if (!token) return <AdminLogin onSuccess={setToken} />
  return <AdminPanel token={token} onLogout={() => signOut()} onExpired={expired} />
}

function AdminPanel({ token, onLogout, onExpired }) {
  const data = useAdminData(token, onExpired)
  const [params, setParams] = useSearchParams()
  const view = views.some((v) => v.id === params.get('view')) ? params.get('view') : 'overview'
  const [query, setQuery] = useState('')
  const [navOpen, setNavOpen] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const go = (id, nextQuery = '') => {
    setParams(id === 'overview' ? {} : { view: id })
    setQuery(nextQuery)
    setNavOpen(false)
  }

  const q = query.trim().toLowerCase()
  const orders = data.orders.filter(
    (o) => !q || [o.id, o.customer, o.email, o.status, ...(o.items ?? []).map((i) => i.name)].join(' ').toLowerCase().includes(q),
  )
  const counts = {
    orders: data.orders.filter((o) => o.status === 'Processing').length,
    messages: data.messages.filter((m) => !m.read).length,
  }
  const current = views.find((v) => v.id === view)
  const openOrder = data.orders.find((o) => o.id === orderId) ?? null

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
              {counts[v.id] > 0 && <span className="nav-count">{counts[v.id]}</span>}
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
          <h1>{current.title}</h1>
          <div className="admin-tools">
            <label className="field admin-search">
              <SearchIcon width={16} height={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search orders, people, pieces…" aria-label="Search" />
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

        {data.loading ? (
          <div className="admin-card admin-loading">
            <span className="spinner" aria-hidden /> Loading studio data…
          </div>
        ) : data.error ? (
          <div className="admin-card admin-loading">
            <p>{data.error}</p>
            <button type="button" className="btn btn-light btn-sm" onClick={data.actions.reload}>
              Try again
            </button>
          </div>
        ) : (
          <>
            {view === 'overview' && (
              <Overview orders={orders} allOrders={data.orders} products={data.products} onOpenOrder={setOrderId} onManage={() => go('catalog')} />
            )}
            {view === 'orders' && <OrdersView orders={orders} onOpen={setOrderId} />}
            {view === 'customers' && <CustomersView orders={data.orders} query={query} onShowOrders={(who) => go('orders', who)} />}
            {view === 'messages' && <MessagesView messages={data.messages} subscribers={data.subscribers} query={query} actions={data.actions} />}
            {view === 'catalog' && <CatalogView products={data.products} query={query} actions={data.actions} onNew={() => setNewOpen(true)} />}
            {view === 'promos' && <PromosView promos={data.promos} query={query} actions={data.actions} />}
          </>
        )}
      </main>

      <OrderDetails order={openOrder} onClose={() => setOrderId(null)} onStatus={data.actions.setOrderStatus} />
      <ProductForm open={newOpen} product={null} onClose={() => setNewOpen(false)} actions={data.actions} />
    </div>
  )
}
