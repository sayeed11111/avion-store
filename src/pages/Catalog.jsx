import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'
import { categories, sortOptions } from '../data/products.js'
import { useStore } from '../store/context.js'
import { sortProducts } from '../utils.js'
import EmptyState from '../components/EmptyState.jsx'

// "All pieces" — category pills + sort.
export default function Catalog() {
  const { products } = useStore()
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const sort = params.get('sort') ?? 'featured'

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  const list = useMemo(
    () => sortProducts(products.filter((p) => !category || p.categories.includes(category)), sort),
    [products, category, sort],
  )
  const current = categories.find((c) => c.slug === category)

  return (
    <div className="container">
      <section className="card page-intro">
        <div>
          <span className="eyebrow">Studio Collection</span>
          <h1>{current ? current.pill : 'All pieces'}</h1>
          <p className="lead">Sculpted oak furniture, kiln-fired ceramics, and warm lighting crafted for everyday living.</p>
        </div>
        <p className="muted intro-count">
          Showing {list.length} piece{list.length === 1 ? '' : 's'}
        </p>
      </section>

      <div className="toolbar">
        <div className="toolbar-filters pills-scroll">
          <button type="button" className={`pill ${!category ? 'is-active' : ''}`} onClick={() => update('category', '')}>
            All pieces
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              className={`pill ${category === c.slug ? 'is-active' : ''}`}
              onClick={() => update('category', c.slug)}
            >
              {c.pill}
            </button>
          ))}
        </div>
        <label className="sort">
          <span className="muted">Sort by</span>
          <select className="select" value={sort} onChange={(e) => update('sort', e.target.value === 'featured' ? '' : e.target.value)}>
            {sortOptions.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {list.length ? (
        <div className="grid-3 catalog-grid" key={category + sort}>
          {list.map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 100}>
              <ProductCard product={p} subtitle ratio="4 / 3" />
            </Reveal>
          ))}
        </div>
      ) : (
        <EmptyState onReset={() => setParams({})} />
      )}
    </div>
  )
}
