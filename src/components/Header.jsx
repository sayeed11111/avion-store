import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useSearchParams } from 'react-router-dom'
import { categories } from '../data/products.js'
import { useStore } from '../store/context.js'
import { BagIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from './Icons.jsx'
import SearchOverlay from './SearchOverlay.jsx'

export default function Header() {
  const { cartCount } = useStore()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [bump, setBump] = useState(false)
  const prevCount = useRef(cartCount)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Little bounce on the bag badge when something is added.
  useEffect(() => {
    if (cartCount > prevCount.current) {
      setBump(true)
      const t = setTimeout(() => setBump(false), 450)
      prevCount.current = cartCount
      return () => clearTimeout(t)
    }
    prevCount.current = cartCount
  }, [cartCount])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const activeCategory = pathname === '/catalog' ? params.get('category') : null

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${menuOpen ? 'menu-open' : ''}`}>
        <div className="container header-row">
          <Link to="/" className="logo" aria-label="Avion home">
            Avion
          </Link>

          <nav className="main-nav" aria-label="Categories">
            {categories.map((c) => (
              <Link
                key={c.slug}
                to={`/catalog?category=${c.slug}`}
                className={activeCategory === c.slug ? 'is-active' : ''}
              >
                {c.label}
              </Link>
            ))}
            <span className="nav-sep" aria-hidden />
            <NavLink to="/about" className={({ isActive }) => (isActive ? 'is-active' : '')}>
              About us
            </NavLink>
          </nav>

          <div className="header-actions">
            <button type="button" className="icon-btn" aria-label="Search (Ctrl+K)" onClick={() => setSearchOpen(true)}>
              <SearchIcon />
            </button>
            <NavLink
              to="/cart"
              className={({ isActive }) => `icon-btn bag-btn ${isActive ? 'is-active' : ''}`}
              aria-label={`Shopping bag, ${cartCount} items`}
            >
              <BagIcon />
              {cartCount > 0 && <span className={`badge ${bump ? 'bump' : ''}`}>{cartCount}</span>}
            </NavLink>
            <NavLink
              to="/admin"
              className={({ isActive }) => `icon-btn ${isActive ? 'is-active' : ''}`}
              aria-label="Studio account"
            >
              <UserIcon />
            </NavLink>
            <button
              type="button"
              className="icon-btn menu-toggle"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <div className="mobile-nav" aria-hidden={!menuOpen} onClick={(e) => e.target.closest('a') && setMenuOpen(false)}>
          <div className="container">
            {categories.map((c, i) => (
              <Link
                key={c.slug}
                to={`/catalog?category=${c.slug}`}
                style={{ '--i': i }}
                tabIndex={menuOpen ? 0 : -1}
                className={activeCategory === c.slug ? 'is-active' : ''}
              >
                {c.label}
              </Link>
            ))}
            <Link to="/shop" style={{ '--i': 6 }} tabIndex={menuOpen ? 0 : -1}>
              All products
            </Link>
            <Link to="/about" style={{ '--i': 7 }} tabIndex={menuOpen ? 0 : -1}>
              About us
            </Link>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
