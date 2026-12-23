import { Link } from 'react-router-dom'
import { useContact } from './contact.js'

const menu = [
  { label: 'New arrivals', to: '/kiln-collection' },
  { label: 'Best sellers', to: '/editions' },
  { label: 'Recently viewed', to: '/studio' },
  { label: 'Popular this week', to: '/shop?sort=popular' },
]

const cats = [
  { label: 'Crockery', to: '/catalog?category=crockery' },
  { label: 'Furniture', to: '/studio?type=furniture' },
  { label: 'Homeware', to: '/studio?type=homeware' },
  { label: 'Plant pots', to: '/catalog?category=plant-pots' },
]

export default function Footer({ minimal = false }) {
  const openContact = useContact()

  if (minimal) {
    return (
      <footer className="site-footer is-minimal">
        <div className="container footer-bottom">
          <Link to="/" className="logo">
            Avion
          </Link>
          <span>Copyright © 2026 Avion Ltd. · 21 New Bond Street, London</span>
        </div>
      </footer>
    )
  }

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="logo">
            Avion
          </Link>
          <p>21 New Bond Street, London. Handcrafted furniture and homeware.</p>
        </div>
        <div>
          <h4>Menu</h4>
          {menu.map((l) => (
            <Link key={l.label} to={l.to}>
              {l.label}
            </Link>
          ))}
        </div>
        <div>
          <h4>Categories</h4>
          {cats.map((l) => (
            <Link key={l.label} to={l.to}>
              {l.label}
            </Link>
          ))}
        </div>
        <div>
          <h4>Our company</h4>
          <Link to="/about">About us</Link>
          <Link to="/our-story">Vacancies</Link>
          <button type="button" onClick={openContact}>
            Contact us
          </button>
          <Link to="/our-story">Privacy</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>Copyright 2026 Avion Ltd.</span>
        <span>London Studio</span>
      </div>
    </footer>
  )
}
