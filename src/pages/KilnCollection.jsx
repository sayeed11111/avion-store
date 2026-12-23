import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import rusticVase from '../assets/rustic-vase.png'
import studio from '../assets/studio.png'
import sunlitRoom from '../assets/sunlit-room.png'
import Carousel from '../components/Carousel.jsx'
import Footer from '../components/Footer.jsx'
import { ArrowRight, MailIcon } from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'
import { ScrollToTop } from '../components/StoreLayout.jsx'
import { useStore } from '../store/context.js'
import { isEmail } from '../utils.js'
import { api } from '../api.js'

const signatureIds = ['dandy-chair', 'lucy-lamp', 'poplar-suede-sofa']

const sections = [
  { id: 'craft', label: 'The Craft' },
  { id: 'signature', label: 'Signature Edit' },
  { id: 'showroom', label: 'London Showroom' },
]

// Seasonal landing page with its own one-page header.
export default function KilnCollection() {
  const { getProduct, notify } = useStore()
  const [active, setActive] = useState('')
  const [email, setEmail] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pieces = signatureIds.map(getProduct).filter(Boolean)

  // Highlight the menu item of the section on screen.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const request = (e) => {
    e.preventDefault()
    if (!isEmail(email)) {
      setInvalid(true)
      return
    }
    setSending(true)
    api
      .sendMessage({ type: 'showroom', email })
      .then(() => {
        setSent(true)
        notify('Invitation requested — we will email you a viewing slot.', 'success')
      })
      .catch((error) => notify(error.message))
      .finally(() => setSending(false))
  }

  return (
    <div className="site kiln">
      <ScrollToTop />
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container header-row">
          <Link to="/" className="logo">
            Avion
          </Link>
          <nav className="main-nav kiln-nav" aria-label="Sections">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} className={active === s.id ? 'is-active' : ''}>
                {s.label}
              </a>
            ))}
          </nav>
          <Link to="/editions" className="btn btn-primary btn-sm">
            Shop the edit
          </Link>
        </div>
      </header>

      <main className="page">
        <section className="container kiln-hero">
          <div className="kiln-hero-text">
            <span className="eyebrow stagger" style={{ '--i': 0 }}>
              Autumn 2026 Release
            </span>
            <h1 className="stagger" style={{ '--i': 1 }}>
              Kiln-fired clay and honest oak
            </h1>
            <p className="lead stagger" style={{ '--i': 2 }}>
              A limited seasonal release of twenty-four numbered furniture pieces and hand-thrown stoneware, shaped for calm, sunlit interiors.
            </p>
            <div className="btn-row stagger" style={{ '--i': 3 }}>
              <a href="#signature" className="btn btn-primary">
                Explore the edit
              </a>
              <a href="#showroom" className="btn btn-soft">
                Book a viewing
              </a>
            </div>
          </div>
          <div className="kiln-hero-media zoom">
            <img src={sunlitRoom} alt="Sunlit room with an oak lounge chair" />
          </div>
        </section>

        <section id="craft" className="container section kiln-craft">
          {[
            {
              img: studio,
              label: 'European Timber',
              title: 'Mortise-and-tenon joinery',
              text: 'Every frame is joined by hand from FSC-certified oak and finished with natural oils, so the grain deepens with use.',
            },
            {
              img: rusticVase,
              label: 'Raw Stoneware',
              title: 'Small-batch kiln glazes',
              text: 'Thrown on traditional kick wheels and fired twice in small kilns, so every glaze keeps its own quiet variation.',
            },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 140} className="card craft-card">
              <div className="zoom craft-media">
                <img src={c.img} alt="" loading="lazy" />
              </div>
              <div className="craft-body">
                <span className="eyebrow">{c.label}</span>
                <h2>{c.title}</h2>
                <p className="muted">{c.text}</p>
              </div>
            </Reveal>
          ))}
        </section>

        <section id="signature" className="container section">
          <Reveal className="section-head">
            <div>
              <span className="eyebrow">Numbered Release</span>
              <h2>Three signature pieces</h2>
            </div>
            <Link to="/catalog" className="link-arrow">
              Get the catalog <ArrowRight width={14} height={14} />
            </Link>
          </Reveal>
          <Reveal>
            <Carousel label="Signature pieces" perView={{ 0: 1.15, 600: 2, 960: 3 }}>
              {pieces.map((p) => (
                <ProductCard key={p.id} product={p} subtitle ratio="4 / 3" />
              ))}
            </Carousel>
          </Reveal>
        </section>

        <section id="showroom" className="container section">
          <Reveal className="card showroom" variant="zoom-in">
            <span className="eyebrow">21 New Bond Street, London</span>
            <h2>Reserve a private showroom viewing</h2>
            <p className="lead">Leave your email and our showroom team will send a calendar link to schedule a one-to-one studio consultation.</p>
            {sent ? (
              <div className="newsletter-done">Thank you — check your inbox for a viewing slot.</div>
            ) : (
              <form className="newsletter-form" onSubmit={request} noValidate>
                <div className={`field ${invalid ? 'is-invalid' : ''}`}>
                  <MailIcon />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setInvalid(false)
                    }}
                    placeholder="your@email.com"
                    aria-label="Email address"
                  />
                </div>
                <button className="btn btn-primary" disabled={sending}>
                  {sending ? 'Sending…' : 'Request invitation'}
                </button>
              </form>
            )}
            {invalid && <p className="form-error">Please enter a valid email address.</p>}
          </Reveal>
        </section>
      </main>

      <Footer minimal />
    </div>
  )
}
