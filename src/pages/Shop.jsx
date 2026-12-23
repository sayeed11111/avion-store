import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import sunlitRoom from '../assets/sunlit-room.png'
import Dropdown from '../components/Dropdown.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { CloseIcon } from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'
import { categories, designers, priceRanges, productTypes, sortOptions } from '../data/products.js'
import { useStore } from '../store/context.js'
import { sortProducts } from '../utils.js'

const PAGE = 4

const allOf = (label, list) => [{ value: '', label }, ...list]

// "All products" — banner, dropdown filters and "Load more".
export default function Shop() {
  const { products } = useStore()
  const [params, setParams] = useSearchParams()
  const [visible, setVisible] = useState(PAGE)
  const [loading, setLoading] = useState(false)

  const filters = {
    category: params.get('category') ?? '',
    type: params.get('type') ?? '',
    price: params.get('price') ?? '',
    designer: params.get('designer') ?? '',
  }
  const sort = params.get('sort') ?? 'featured'

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setVisible(PAGE)
  }

  const list = useMemo(() => {
    const range = priceRanges.find((r) => r.slug === filters.price)
    const filtered = products.filter(
      (p) =>
        (!filters.category || p.categories.includes(filters.category)) &&
        (!filters.type || p.type === filters.type) &&
        (!filters.designer || p.designer === filters.designer) &&
        (!range || (p.price >= range.min && p.price < range.max)),
    )
    return sortProducts(filtered, sort)
  }, [products, filters.category, filters.type, filters.designer, filters.price, sort])

  const shown = list.slice(0, visible)
  const activeCount = Object.values(filters).filter(Boolean).length

  const loadMore = () => {
    setLoading(true)
    setTimeout(() => {
      setVisible((v) => v + PAGE)
      setLoading(false)
    }, 450)
  }

  return (
    <div className="container">
      <section className="shop-banner zoom">
        <img src={sunlitRoom} alt="" />
        <h1>All products</h1>
      </section>

      <div className="toolbar">
        <div className="toolbar-filters">
          <Dropdown
            label="Category"
            value={filters.category}
            onChange={(v) => setParam('category', v)}
            options={allOf('All', categories.map((c) => ({ value: c.slug, label: c.label })))}
          />
          <Dropdown
            label="Product type"
            value={filters.type}
            onChange={(v) => setParam('type', v)}
            options={allOf('All', productTypes.map((t) => ({ value: t.slug, label: t.label })))}
          />
          <Dropdown
            label="Price"
            value={filters.price}
            onChange={(v) => setParam('price', v)}
            options={allOf('Any', priceRanges.map((r) => ({ value: r.slug, label: r.label })))}
          />
          <Dropdown
            label="Studio"
            value={filters.designer}
            onChange={(v) => setParam('designer', v)}
            options={allOf('All', designers.map((d) => ({ value: d, label: d })))}
          />
          {activeCount > 0 && (
            <button
              type="button"
              className="clear-btn"
              onClick={() => {
                setParams(sort !== 'featured' ? { sort } : {}, { replace: true })
                setVisible(PAGE)
              }}
            >
              <CloseIcon width={14} height={14} /> Clear filters
            </button>
          )}
        </div>
        <label className="sort">
          <span className="muted">Sort by</span>
          <select className="select" value={sort} onChange={(e) => setParam('sort', e.target.value === 'featured' ? '' : e.target.value)}>
            {sortOptions.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {shown.length ? (
        <div className="grid-4 shop-grid">
          {shown.map((p, i) => (
            <Reveal key={p.id} delay={(i % PAGE) * 90}>
              <ProductCard product={p} variant="stack" ratio="3 / 4" />
            </Reveal>
          ))}
        </div>
      ) : (
        <EmptyState onReset={() => setParams({}, { replace: true })} />
      )}

      <div className="load-more">
        <p className="muted">
          Showing {shown.length} of {list.length} pieces
        </p>
        {visible < list.length && (
          <button type="button" className="btn btn-soft" onClick={loadMore} disabled={loading}>
            {loading ? <span className="spinner" aria-hidden /> : null}
            {loading ? 'Loading…' : 'Load more pieces'}
          </button>
        )}
      </div>
    </div>
  )
}
