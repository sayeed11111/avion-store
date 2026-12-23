import { Link } from 'react-router-dom'
import studio from '../assets/studio.png'
import CountUp from '../components/CountUp.jsx'
import Reveal from '../components/Reveal.jsx'

const stats = [
  { to: 400, suffix: '+', title: 'Partner ateliers & outlets', text: 'Independent workshops and boutiques across Europe.' },
  { to: 100, suffix: '%', title: 'Recycled packaging', text: 'Every order ships in moulded pulp and paperboard.' },
  { to: 24, suffix: 'h', title: 'Standard UK dispatch', text: 'Order before 3pm for next-day delivery from the studio.' },
]

export default function OurStory() {
  return (
    <div className="container">
      <section className="story-head">
        <span className="eyebrow stagger" style={{ '--i': 0 }}>
          Our Story
        </span>
        <h1 className="stagger" style={{ '--i': 1 }}>
          A brand built on the love of craftsmanship, quality and outstanding customer service
        </h1>
        <p className="lead stagger" style={{ '--i': 2 }}>
          Founded in London in 2018, Avion partners directly with independent timber workshops and ceramic ateliers across Europe.
        </p>
      </section>

      <Reveal className="story-media zoom" variant="zoom-in">
        <img src={studio} alt="Craftsman at work in the Avion workshop surrounded by ceramics" />
      </Reveal>

      <section className="grid-3 story-stats">
        {stats.map((s, i) => (
          <Reveal key={s.title} delay={i * 120} className="card stat-card">
            <strong>
              <CountUp to={s.to} suffix={s.suffix} />
            </strong>
            <h3>{s.title}</h3>
            <p className="muted">{s.text}</p>
          </Reveal>
        ))}
      </section>

      <Reveal className="card story-cta">
        <div>
          <h2>Designed to age gracefully</h2>
          <p className="muted">
            We use slow-grown oak, full-grain leather and stoneware that develops character over time, so every piece looks better the longer you
            live with it.
          </p>
        </div>
        <div className="btn-row">
          <Link to="/shop" className="btn btn-primary">
            Explore collection
          </Link>
          <Link to="/about" className="btn btn-light">
            Read our story
          </Link>
        </div>
      </Reveal>
    </div>
  )
}
