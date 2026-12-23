import { Link } from 'react-router-dom'
import studio from '../assets/studio.png'
import sunlitRoom from '../assets/sunlit-room.png'
import { useContact } from '../components/contact.js'
import Features from '../components/Features.jsx'
import Newsletter from '../components/Newsletter.jsx'
import Reveal from '../components/Reveal.jsx'

export default function About() {
  const openContact = useContact()

  return (
    <>
      <section className="container about-head">
        <div>
          <span className="eyebrow">About Avion</span>
          <h1>A brand built on the love of craftsmanship, quality and outstanding customer service</h1>
        </div>
        <Link to="/shop" className="btn btn-soft">
          View our products
        </Link>
      </section>

      <section className="container about-stack">
        <Reveal className="card split-card">
          <div className="split-text">
            <h2>From a studio in London to a global brand with over 400 outlets</h2>
            <p>
              When we started Avion, the idea was simple. Make high quality furniture affordable and available for the mass market without sacrificing
              the timber or tactile finish.
            </p>
            <p className="muted">
              Handmade or machine-joined furniture and homeware is what we live, breathe and design so our Chelsea boutique became the hotbed for the
              London interior design community.
            </p>
            <button type="button" className="btn btn-light" onClick={openContact}>
              Get in touch
            </button>
          </div>
          <div className="split-media zoom">
            <img src={studio} alt="Craftsman shaping wood in the Avion studio" loading="lazy" />
          </div>
        </Reveal>

        <Reveal className="card split-card is-reversed">
          <div className="split-media zoom">
            <img src={sunlitRoom} alt="Oak chair in a sunlit room" loading="lazy" className="focus-right" />
          </div>
          <div className="split-text">
            <h2>Our service isn&apos;t just personal, it&apos;s actually hyper personally exquisite</h2>
            <p>
              From bespoke upholstery swatches to white-glove room placement, our studio concierge guides every order from workshop to doorstep.
            </p>
            <p className="muted">Every piece is packed in 100% recycled moulded pulp and arrives ready to live with, not to unpack.</p>
            <Link to="/shop" className="btn btn-primary">
              Explore collection
            </Link>
          </div>
        </Reveal>
      </section>

      <section className="container section">
        <Reveal as="h2" className="section-title">
          What makes our brand different
        </Reveal>
        <Features />
      </section>

      <Newsletter button="Sign up" source="about" />
    </>
  )
}
