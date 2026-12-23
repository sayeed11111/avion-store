import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import studio from '../assets/studio.png'
import sunlitRoom from '../assets/sunlit-room.png'
import { useContact } from '../components/contact.js'
import Features from '../components/Features.jsx'
import { ArrowRight } from '../components/Icons.jsx'
import Newsletter from '../components/Newsletter.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'
import { useStore } from '../store/context.js'

const topIds = ['dandy-chair', 'rustic-vase-set']
const bottomIds = ['silky-vase', 'lucy-lamp', 'poplar-suede-sofa']

export default function Home() {
  const { getProduct } = useStore()
  const openContact = useContact()
  const heroImg = useRef(null)

  // Soft parallax on the hero photo.
  useEffect(() => {
    const onScroll = () => {
      if (heroImg.current) heroImg.current.style.translate = `0 ${Math.min(window.scrollY, 600) * 0.15}px`
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const top = topIds.map(getProduct).filter(Boolean)
  const bottom = bottomIds.map(getProduct).filter(Boolean)

  return (
    <>
      <section className="container hero-wrap">
        <div className="home-hero">
          <img ref={heroImg} src={sunlitRoom} alt="Sunlit living room with an oak chair and terracotta ceramics" className="home-hero-img" />
          <div className="home-hero-card">
            <span className="eyebrow stagger" style={{ '--i': 0 }}>
              Autumn Studio Edit
            </span>
            <h1 className="stagger" style={{ '--i': 1 }}>
              The furniture brand for the future
            </h1>
            <p className="stagger" style={{ '--i': 2 }}>
              Timeless European oak joinery, kiln-fired stoneware, and tactile upholstery made to age gracefully in modern homes.
            </p>
            <Link to="/shop" className="btn btn-primary stagger" style={{ '--i': 3 }}>
              Explore collection
              <ArrowRight width={16} height={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="container section">
        <Features />
      </section>

      <section className="container">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">Curated Pieces</span>
            <h2>New ceramics &amp; seating</h2>
          </div>
          <Link to="/catalog" className="btn btn-soft">
            View full catalog
          </Link>
        </Reveal>

        <div className="home-top-grid">
          {top.map((p, i) => (
            <Reveal key={p.id} delay={i * 120}>
              <ProductCard product={p} ratio="16 / 11" />
            </Reveal>
          ))}
        </div>
        <div className="grid-3 home-bottom-grid">
          {bottom.map((p, i) => (
            <Reveal key={p.id} delay={i * 120}>
              <ProductCard product={p} ratio="4 / 4.4" />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal className="card split-card">
          <div className="split-text">
            <span className="eyebrow">Our London Atelier</span>
            <h2>From a studio in London to a global brand</h2>
            <p>
              When we started Avion, the idea was simple: make high quality furniture affordable and available for the everyday home, without
              compromising on natural materials or honest joinery.
            </p>
            <p className="muted">
              Today, our pieces are shaped by partner workshops across Europe and fired in small kilns so every glaze and grain remains distinct.
            </p>
            <button type="button" className="btn btn-light" onClick={openContact}>
              Get in touch
            </button>
          </div>
          <div className="split-media zoom">
            <img src={studio} alt="Artisan working in a sunlit woodworking and ceramics studio" loading="lazy" />
          </div>
        </Reveal>
      </section>

      <Newsletter />
    </>
  )
}
