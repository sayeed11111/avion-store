import EmptyState from '../components/EmptyState.jsx'
import FilterPanel, { ActiveFilters } from '../components/FilterPanel.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'
import SortSelect from '../components/SortSelect.jsx'
import { categories } from '../data/products.js'
import { useFilters } from '../filters.js'
import { useStore } from '../store/context.js'

// "All pieces" — quick category pills, checkbox filters on the left, sort on the right.
export default function Catalog() {
  const { products } = useStore()
  const f = useFilters(products)
  const picked = f.filters.categories
  const single = picked.length === 1 ? categories.find((c) => c.slug === picked[0]) : null

  return (
    <div className="container">
      <section className="card page-intro">
        <div>
          <span className="eyebrow">Studio Collection</span>
          <h1>{single ? single.pill : 'All pieces'}</h1>
          <p className="lead">Sculpted oak furniture, kiln-fired ceramics, and warm lighting crafted for everyday living.</p>
        </div>
        <p className="muted intro-count">
          Showing {f.list.length} of {products.length} pieces
        </p>
      </section>

      <div className="toolbar">
        <div className="toolbar-filters pills-scroll">
          <button type="button" className={`pill ${!picked.length ? 'is-active' : ''}`} onClick={() => f.clearGroup('categories')}>
            All pieces
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              className={`pill ${picked.includes(c.slug) ? 'is-active' : ''}`}
              onClick={() => (picked.length === 1 && picked[0] === c.slug ? f.clearGroup('categories') : f.setOnly('categories', c.slug))}
            >
              {c.pill}
            </button>
          ))}
        </div>
        <SortSelect value={f.filters.sort} onChange={f.setSort} />
      </div>

      <div className="studio-layout">
        <FilterPanel f={f} />
        <div>
          <ActiveFilters f={f} />
          {f.list.length ? (
            <div className="grid-3 catalog-grid">
              {f.list.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 90}>
                  <ProductCard product={p} subtitle ratio="4 / 3" />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState onReset={f.reset} />
          )}
        </div>
      </div>
    </div>
  )
}
