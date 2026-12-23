import { Link } from 'react-router-dom'
import Carousel from '../components/Carousel.jsx'
import { BagIcon } from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'
import { useStore } from '../store/context.js'
import { formatPrice } from '../utils.js'

const featured = [
  { id: 'poplar-suede-sofa', label: 'Featured Seating' },
  { id: 'nordic-oak-table', label: 'Dining Edition' },
]

// "Furniture & kiln editions" — two feature cards and a slider of smaller cards.
export default function Editions() {
  const { getProduct, products, addToCart } = useStore()
  const big = featured.map((f) => ({ ...f, product: getProduct(f.id) })).filter((f) => f.product)
  const rest = products.filter((p) => !featured.some((f) => f.id === p.id))

  return (
    <div className="container">
      <section className="editions-head">
        <span className="eyebrow">Curated Editions</span>
        <h1>Furniture &amp; kiln editions</h1>
      </section>

      <div className="editions-featured">
        {big.map(({ product, label }, i) => (
          <Reveal key={product.id} delay={i * 140} variant={i ? 'from-right' : 'from-left'} className="card edition-card">
            <Link to={`/product/${product.id}`} className="edition-media zoom">
              <img src={product.image} alt={product.name} />
            </Link>
            <div className="edition-body">
              <span className="eyebrow">{label}</span>
              <Link to={`/product/${product.id}`}>
                <h2>{product.name}</h2>
              </Link>
              <p className="muted">{product.description}</p>
              <div className="edition-foot">
                <span className="edition-price">{formatPrice(product.price)}</span>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => addToCart(product)} disabled={product.stock <= 0}>
                  <BagIcon width={14} height={14} />
                  Add to bag
                </button>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="editions-rest">
        <Carousel label="More editions" perView={{ 0: 1.3, 560: 2, 860: 3, 1100: 4 }} autoplay={4500}>
          {rest.map((p) => (
            <ProductCard key={p.id} product={p} variant="add" ratio="4 / 3" />
          ))}
        </Carousel>
      </Reveal>
    </div>
  )
}
