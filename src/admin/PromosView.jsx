import { useState } from 'react'
import { PlusIcon, TrashIcon } from '../components/Icons.jsx'
import { formatDate } from './format.js'

export default function PromosView({ promos, query, actions }) {
  const [code, setCode] = useState('')
  const [percent, setPercent] = useState('10')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const q = query.trim().toUpperCase()
  const shown = promos.filter((p) => !q || p.code.includes(q))

  const create = async (e) => {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (!/^[A-Z0-9-]{3,20}$/.test(c)) return setError('Use 3–20 letters, digits or dashes.')
    const n = Number(percent)
    if (!(n >= 1 && n <= 90)) return setError('Discount must be between 1 and 90%.')
    setSaving(true)
    try {
      await actions.createPromo(c, n)
      setCode('')
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <form className="admin-card promo-create" onSubmit={create} noValidate>
        <div>
          <h2>New promo code</h2>
          <p className="muted chart-sub">Shoppers type it in the bag to get a discount.</p>
        </div>
        <label>
          <span className="label">Code</span>
          <div className={`field ${error ? 'is-invalid' : ''}`}>
            <input
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase())
                setError('')
              }}
              placeholder="WINTER20"
              maxLength={20}
            />
          </div>
        </label>
        <label>
          <span className="label">Discount, %</span>
          <div className="field">
            <input type="number" min="1" max="90" value={percent} onChange={(e) => setPercent(e.target.value)} />
          </div>
        </label>
        <button className="btn btn-primary" disabled={saving}>
          <PlusIcon width={16} height={16} /> Create
        </button>
        {error && <p className="form-error promo-error">{error}</p>}
      </form>

      <div className="admin-card">
        <div className="card-head">
          <h2>
            {shown.length} code{shown.length === 1 ? '' : 's'}
          </h2>
        </div>
        {shown.length ? (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th className="num">Discount</th>
                  <th className="num">Used</th>
                  <th>Created</th>
                  <th>Active</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((p, i) => (
                  <tr key={p.code} style={{ '--i': Math.min(i, 12) }}>
                    <td>
                      <span className="code-chip">{p.code}</span>
                    </td>
                    <td className="num">{p.percent}%</td>
                    <td className="num">{p.uses}</td>
                    <td className="nowrap">{formatDate(p.createdAt)}</td>
                    <td>
                      <label className="switch">
                        <input type="checkbox" checked={p.active} onChange={(e) => actions.setPromoActive(p.code, e.target.checked)} aria-label={`${p.code} active`} />
                        <span className="switch-track" />
                        {p.active ? 'On' : 'Paused'}
                      </label>
                    </td>
                    <td className="num">
                      <button type="button" className="icon-btn danger" onClick={() => actions.deletePromo(p.code)} aria-label={`Delete ${p.code}`}>
                        <TrashIcon width={16} height={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="table-empty muted">No promo codes yet.</p>
        )}
      </div>
    </>
  )
}
