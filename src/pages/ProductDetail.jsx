import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Accordion from '../components/Accordion.jsx'
import Carousel from '../components/Carousel.jsx'
import { ArrowRight, BagIcon, CheckIcon } from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import QtyStepper from '../components/QtyStepper.jsx'
import Reveal from '../components/Reveal.jsx'
import { categories, categoryLabel, productTypes } from '../data/products.js'
import { useStore } from '../store/context.js'
import { formatPrice } from '../utils.js'
import NotFound from './NotFound.jsx'

const collectionName = {
  chairs: 'Seating Collection',
  ceramics: 'Ceramics Collection',
  tables: 'Oak Collection',
  lighting: 'Lighting Collection',
  'plant-pots': 'Garden Collection',
  crockery: 'Table Collection',
}

const care = {
  furniture: 'Dust with a soft dry cloth. Re-oil the oak once or twice a year and keep it out of direct heat so the timber stays stable.',
  sofas: 'Vacuum the suede gently with a soft brush. Blot spills straight away and rotate the cushions every few weeks.',
  homeware: 'Hand wash in warm water with mild soap. Not suitable for the dishwasher; small glaze variations are part of the firing.',
  lighting: 'Use a warm LED bulb up to 40W (E27). Wipe the brass with a dry cloth and remove dust from the linen with a soft brush.',
}

export default function ProductDetail() {
  const { id } = useParams()
  const { getProduct, products, addToCart } = useStore()
  const product = getProduct(id)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const timer = useRef(null)
  const mediaRef = useRef(null)

  if (!product) return <NotFound />

  const cat = categories.find((c) => c.slug === product.categories[0])
  const soldOut = product.stock <= 0
  const related = [
    ...products.filter((p) => p.id !== product.id && p.categories.some((c) => product.categories.includes(c))),
    ...products.filter((p) => p.id !== product.id && !p.categories.some((c) => product.categories.includes(c))),
  ].slice(0, 6)

  const add = () => {
    addToCart(product, qty)
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1800)
  }

  // Image follows the mouse a little for a "zoom lens" feel.
  const onMove = (e) => {
    const r = mediaRef.current.getBoundingClientRect()
    mediaRef.current.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`)
    mediaRef.current.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`)
  }

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to={`/catalog?category=${cat?.slug ?? ''}`}>{cat?.label ?? 'Catalog'}</Link>
        <span>/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <section className="pdp">
        <div className="pdp-media card" ref={mediaRef} onMouseMove={onMove}>
          <img src={product.image} alt={product.name} />
        </div>

        <div className="pdp-info">
          <span className="eyebrow">{collectionName[product.categories[0]] ?? categoryLabel(product)}</span>
          <h1>{product.name}</h1>
          <p className="pdp-price">{formatPrice(product.price)}</p>

          <h2 className="pdp-label">Description</h2>
          <p className="pdp-desc">{product.description}</p>

          <dl className="pdp-specs card">
            <div>
              <dt>Height</dt>
              <dd>{product.dims.height}</dd>
            </div>
            <div>
              <dt>Width</dt>
              <dd>{product.dims.width}</dd>
            </div>
            <div>
              <dt>Depth</dt>
              <dd>{product.dims.depth}</dd>
            </div>
          </dl>

          <p className={`stock-note ${product.stock <= 3 ? 'is-low' : ''}`}>
            <span className="stock-dot" />
            {soldOut ? 'Sold out — back after the next kiln firing' : product.stock <= 3 ? `Only ${product.stock} left in the studio` : 'In stock · ships next day'}
          </p>

          <div className="pdp-buy">
            <QtyStepper value={qty} onChange={setQty} max={Math.max(1, product.stock)} />
            <button type="button" className={`btn btn-primary pdp-add ${added ? 'is-added' : ''}`} onClick={add} disabled={soldOut}>
              {added ? <CheckIcon width={16} height={16} /> : <BagIcon width={16} height={16} />}
              {soldOut ? 'Sold out' : added ? 'Added to bag' : 'Add to bag'}
            </button>
          </div>
          {added && (
            <Link to="/cart" className="link-arrow go-bag">
              View your bag <ArrowRight width={14} height={14} />
            </Link>
          )}

          <Accordion
            items={[
              {
                title: 'Product details',
                content: (
                  <dl className="detail-list">
                    <div>
                      <dt>Designer</dt>
                      <dd>{product.designer}</dd>
                    </div>
                    <div>
                      <dt>Category</dt>
                      <dd>{categoryLabel(product)}</dd>
                    </div>
                    <div>
                      <dt>Type</dt>
                      <dd>{productTypes.find((t) => t.slug === product.type)?.label ?? 'Studio piece'}</dd>
                    </div>
                    <div>
                      <dt>Material</dt>
                      <dd>{product.material}</dd>
                    </div>
                    <div>
                      <dt>Size (H × W × D)</dt>
                      <dd>
                        {product.dims.height} × {product.dims.width} × {product.dims.depth}
                      </dd>
                    </div>
                    <div>
                      <dt>In the studio</dt>
                      <dd>{product.stock > 0 ? `${product.stock} available` : 'Sold out'}</dd>
                    </div>
                    <div>
                      <dt>Product code</dt>
                      <dd className="mono">AV-{product.id.toUpperCase().slice(0, 12)}</dd>
                    </div>
                  </dl>
                ),
              },
              { title: 'Materials & care', content: <p>{care[product.type] ?? care.homeware}</p> },
              {
                title: 'Delivery & returns',
                content: (
                  <ul className="detail-bullets">
                    <li>Free next-day delivery across the UK on orders placed before 3pm.</li>
                    <li>Large furniture arrives with two-person white-glove placement.</li>
                    <li>30-day returns in the original recycled packaging.</li>
                  </ul>
                ),
              },
            ]}
          />
        </div>
      </section>

      <section className="section related">
        <Reveal className="section-head">
          <h2>You might also like</h2>
          <Link to={`/catalog?category=${cat?.slug ?? ''}`} className="link-arrow">
            View collection <ArrowRight width={14} height={14} />
          </Link>
        </Reveal>
        <Reveal>
          <Carousel label="Related pieces" perView={{ 0: 1.2, 600: 2, 960: 3 }}>
            {related.map((p) => (
              <ProductCard key={p.id} product={p} ratio="4 / 3" />
            ))}
          </Carousel>
        </Reveal>
      </section>
    </div>
  )
}
