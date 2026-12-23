import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EditIcon, PlusIcon, TrashIcon } from '../components/Icons.jsx'
import Modal from '../components/Modal.jsx'
import QtyStepper from '../components/QtyStepper.jsx'
import { categories, categoryLabel, designers, productImages, productTypes } from '../data/products.js'
import { formatPrice } from '../utils.js'

const imageChoices = Object.entries(productImages)

const blank = {
  name: '',
  price: '',
  stock: '10',
  category: 'ceramics',
  type: 'homeware',
  designer: designers[0],
  material: '',
  imageKey: 'studio',
  short: '',
  description: '',
  height: '',
  width: '',
  depth: '',
}

const toForm = (p) =>
  p
    ? {
        name: p.name,
        price: String(p.price),
        stock: String(p.stock),
        category: p.categories?.[0] ?? 'ceramics',
        type: p.type,
        designer: p.designer,
        material: p.material ?? '',
        imageKey: p.imageKey ?? 'studio',
        short: p.short ?? '',
        description: p.description ?? '',
        height: p.dims?.height === '—' ? '' : (p.dims?.height ?? ''),
        width: p.dims?.width === '—' ? '' : (p.dims?.width ?? ''),
        depth: p.dims?.depth === '—' ? '' : (p.dims?.depth ?? ''),
      }
    : blank

// Add or edit a piece. `product` = null means "new".
export function ProductForm({ open, product, onClose, actions }) {
  return (
    <Modal open={open} onClose={onClose} title={product ? `Edit ${product.name}` : 'New piece'} width={620}>
      {open && <ProductFormBody key={product?.id ?? 'new'} product={product} onClose={onClose} actions={actions} />}
    </Modal>
  )
}

function ProductFormBody({ product, onClose, actions }) {
  const [form, setForm] = useState(() => toForm(product))
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => ({ ...er, [k]: false }))
    setServerError('')
  }

  const submit = async (e) => {
    e.preventDefault()
    const next = { name: form.name.trim().length < 3, price: !(Number(form.price) > 0) }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    const fields = {
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock) || 0,
      category: form.category,
      type: form.type,
      designer: form.designer,
      material: form.material.trim() || 'Studio edition',
      imageKey: form.imageKey,
      short: form.short.trim(),
      description: form.description.trim(),
      dims: { height: form.height, width: form.width, depth: form.depth },
    }
    setSaving(true)
    try {
      if (product) await actions.updateProduct(product.id, fields, `${fields.name} saved`)
      else await actions.createProduct(fields)
      onClose()
    } catch (err) {
      setServerError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="stack-form product-form" onSubmit={submit} noValidate>
      <label>
        <span className="label">Name</span>
        <div className={`field ${errors.name ? 'is-invalid' : ''}`}>
          <input value={form.name} onChange={update('name')} placeholder="e.g. The Linen Stool" />
        </div>
      </label>
      <div className="form-row form-row-3">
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
        <label>
          <span className="label">Designer</span>
          <div className="field">
            <select value={form.designer} onChange={update('designer')}>
              {[...new Set([...designers, form.designer])].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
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
                  {c.pill}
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
          {imageChoices.map(([k, src]) => (
            <label key={k} className={form.imageKey === k ? 'is-active' : ''}>
              <input type="radio" name="imageKey" value={k} checked={form.imageKey === k} onChange={update('imageKey')} className="sr-only" />
              <img src={src} alt={k} />
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        <span className="label">Material</span>
        <div className="field">
          <input value={form.material} onChange={update('material')} placeholder="e.g. Solid oiled oak" />
        </div>
      </label>
      <div className="form-row form-row-3">
        {['height', 'width', 'depth'].map((d) => (
          <label key={d}>
            <span className="label cap">{d}</span>
            <div className="field">
              <input value={form[d]} onChange={update(d)} placeholder="e.g. 75cm" maxLength={12} />
            </div>
          </label>
        ))}
      </div>
      <label>
        <span className="label">Short line (shown in the bag)</span>
        <div className="field">
          <input value={form.short} onChange={update('short')} maxLength={140} placeholder="What makes it special?" />
        </div>
      </label>
      <label>
        <span className="label">Description</span>
        <div className="field field-area">
          <textarea rows={3} value={form.description} onChange={update('description')} maxLength={800} />
        </div>
      </label>
      {serverError && <p className="form-error">{serverError}</p>}
      <button className="btn btn-primary btn-block" disabled={saving}>
        {saving ? 'Saving…' : product ? 'Save changes' : 'Publish piece'}
      </button>
    </form>
  )
}

export default function CatalogView({ products, query, actions, onNew }) {
  const [editing, setEditing] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const q = query.trim().toLowerCase()
  const shown = products.filter((p) => !q || `${p.id} ${p.name} ${p.material}`.toLowerCase().includes(q))

  return (
    <div className="admin-card">
      <div className="card-head">
        <h2>{shown.length} pieces</h2>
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
            {shown.map((p, i) => (
              <tr key={p.id} style={{ '--i': Math.min(i, 12) }}>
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
                  <QtyStepper value={p.stock} min={0} max={9999} onChange={(v) => actions.setStock(p.id, v)} label={`Stock of ${p.name}`} />
                </td>
                <td className="num nowrap">
                  <button type="button" className="icon-btn" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}>
                    <EditIcon width={16} height={16} />
                  </button>{' '}
                  <button type="button" className="icon-btn danger" onClick={() => setConfirm(p)} aria-label={`Delete ${p.name}`}>
                    <TrashIcon width={16} height={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ProductForm open={!!editing} product={editing} onClose={() => setEditing(null)} actions={actions} />

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Remove piece?" width={420}>
        <p className="muted">{confirm?.name} will disappear from the storefront. Past orders keep their copy of it.</p>
        <div className="btn-row modal-actions">
          <button type="button" className="btn btn-light" onClick={() => setConfirm(null)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={async () => {
              await actions.deleteProduct(confirm)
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
