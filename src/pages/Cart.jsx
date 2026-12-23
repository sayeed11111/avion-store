import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BagIcon, CheckIcon, CloseIcon } from '../components/Icons.jsx'
import Modal from '../components/Modal.jsx'
import ProductCard from '../components/ProductCard.jsx'
import QtyStepper from '../components/QtyStepper.jsx'
import { useStore } from '../store/context.js'
import { formatPrice, isEmail } from '../utils.js'

export default function Cart() {
  const { cartLines, subtotal, discount, total, promo, applyPromo, clearPromo, setQty, removeFromCart, checkout, products, notify } = useStore()
  const [leaving, setLeaving] = useState([])
  const [open, setOpen] = useState(false)
  const [order, setOrder] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', address: '' })
  const [errors, setErrors] = useState({})
  const [placing, setPlacing] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [code, setCode] = useState('')
  const [codeState, setCodeState] = useState({ checking: false, error: '' })

  const submitCode = async (e) => {
    e.preventDefault()
    if (!code.trim()) return
    setCodeState({ checking: true, error: '' })
    try {
      const result = await applyPromo(code.trim())
      setCode('')
      setCodeState({ checking: false, error: '' })
      notify(`${result.code} applied — ${result.percent}% off`, 'success')
    } catch (error) {
      setCodeState({ checking: false, error: error.message })
    }
  }

  const remove = (id) => {
    setLeaving((l) => [...l, id])
    setTimeout(() => {
      removeFromCart(id)
      setLeaving((l) => l.filter((x) => x !== id))
    }, 320)
  }

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: false }))
  }

  const placeOrder = (e) => {
    e.preventDefault()
    const next = { name: !form.name.trim(), email: !isEmail(form.email), address: form.address.trim().length < 6 }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    setPlacing(true)
    setOrderError('')
    checkout({ name: form.name.trim(), email: form.email.trim(), address: form.address.trim() })
      .then(setOrder)
      .catch((error) => setOrderError(error.message))
      .finally(() => setPlacing(false))
  }

  const closeModal = () => {
    setOpen(false)
    if (order) {
      // Wait for the modal to fade out, then show the empty bag.
      setTimeout(() => {
        setOrder(null)
        setForm({ name: '', email: '', address: '' })
      }, 300)
    }
  }

  if (!cartLines.length && !order) {
    const picks = products.slice(0, 3)
    return (
      <div className="container cart-page">
        <div className="cart-head">
          <h1>Your shopping bag</h1>
        </div>
        <div className="card cart-empty">
          <span className="cart-empty-icon">
            <BagIcon width={28} height={28} />
          </span>
          <h2>Your bag is empty</h2>
          <p className="muted">Pieces you add will wait for you here.</p>
          <Link to="/shop" className="btn btn-primary">
            Start browsing
          </Link>
        </div>
        <h2 className="cart-picks-title">Studio favourites</h2>
        <div className="grid-3">
          {picks.map((p) => (
            <ProductCard key={p.id} product={p} ratio="4 / 3" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container cart-page">
      <div className="cart-head">
        <h1>Your shopping bag</h1>
        <Link to="/shop" className="link-arrow">
          Continue browsing <ArrowRight width={14} height={14} />
        </Link>
      </div>

      <div className="cart-layout">
        <ul className="cart-lines">
          {cartLines.map(({ id, qty, product }, i) => (
            <li key={id} className={`card cart-line ${leaving.includes(id) ? 'is-leaving' : ''}`} style={{ '--i': i }}>
              <Link to={`/product/${id}`} className="cart-thumb zoom">
                <img src={product.image} alt={product.name} />
              </Link>
              <div className="cart-line-info">
                <Link to={`/product/${id}`}>
                  <h3>{product.name}</h3>
                </Link>
                <p className="muted">{product.short}</p>
                <span className="cart-unit">{formatPrice(product.price)}</span>
              </div>
              <QtyStepper value={qty} onChange={(v) => setQty(id, v)} max={Math.max(qty, product.stock)} />
              <span className="cart-line-total">{formatPrice(product.price * qty)}</span>
              <button type="button" className="cart-remove" onClick={() => remove(id)} aria-label={`Remove ${product.name}`}>
                <CloseIcon width={14} height={14} />
              </button>
            </li>
          ))}
        </ul>

        <aside className="card summary">
          <h2>Order summary</h2>
          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div>
              <dt>Studio delivery</dt>
              <dd className="brand-text">Complimentary</dd>
            </div>
            {promo && (
              <div className="summary-discount">
                <dt>
                  Code <strong>{promo.code}</strong> ({promo.percent}%)
                  <button type="button" className="text-btn" onClick={clearPromo}>
                    Remove
                  </button>
                </dt>
                <dd>−{formatPrice(discount)}</dd>
              </div>
            )}
            <div className="summary-total">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>
          {!promo && (
            <form className="promo-form" onSubmit={submitCode} noValidate>
              <div className={`field ${codeState.error ? 'is-invalid' : ''}`}>
                <input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase())
                    setCodeState({ checking: false, error: '' })
                  }}
                  placeholder="Promo code"
                  aria-label="Promo code"
                  maxLength={20}
                />
              </div>
              <button className="btn btn-light" disabled={codeState.checking || !code.trim()}>
                {codeState.checking ? '…' : 'Apply'}
              </button>
              {codeState.error && <p className="form-error">{codeState.error}</p>}
            </form>
          )}
          <p className="muted summary-note">Taxes and next-day recycled packaging included at checkout.</p>
          <button type="button" className="btn btn-primary btn-block" onClick={() => setOpen(true)} disabled={!cartLines.length}>
            Proceed to checkout
          </button>
        </aside>
      </div>

      <Modal open={open} onClose={closeModal} title={order ? 'Order placed' : 'Checkout'}>
        {order ? (
          <div className="order-done">
            <span className="order-done-icon">
              <CheckIcon width={28} height={28} />
            </span>
            <p>
              Thank you, {order.customer.split(' ')[0]}! Your order <strong>#{order.id}</strong> for {formatPrice(order.total)} is being prepared in the
              studio.
            </p>
            <Link to="/shop" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>
              Continue shopping
            </Link>
          </div>
        ) : (
          <form className="stack-form" onSubmit={placeOrder} noValidate>
            <p className="muted">Pay on delivery. We will email a confirmation and delivery slot.</p>
            <label>
              <span className="label">Full name</span>
              <div className={`field ${errors.name ? 'is-invalid' : ''}`}>
                <input value={form.name} onChange={update('name')} placeholder="Jane Doe" autoComplete="name" />
              </div>
            </label>
            <label>
              <span className="label">Email</span>
              <div className={`field ${errors.email ? 'is-invalid' : ''}`}>
                <input value={form.email} onChange={update('email')} placeholder="you@example.com" type="email" autoComplete="email" />
              </div>
            </label>
            <label>
              <span className="label">Delivery address</span>
              <div className={`field ${errors.address ? 'is-invalid' : ''}`}>
                <input value={form.address} onChange={update('address')} placeholder="Street, city, postcode" autoComplete="street-address" />
              </div>
            </label>
            <div className="checkout-total">
              <span>Total{promo ? ` (with ${promo.code})` : ''}</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            {orderError && (
              <p className="form-error" role="alert">
                {orderError}
              </p>
            )}
            <button className="btn btn-primary btn-block" disabled={placing}>
              {placing ? <span className="spinner" aria-hidden /> : null}
              {placing ? 'Placing order…' : 'Place order'}
            </button>
          </form>
        )}
      </Modal>
    </div>
  )
}
