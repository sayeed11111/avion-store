import truck from '../assets/icon-1.png'
import tools from '../assets/icon-2.png'
import leaf from '../assets/icon-3.png'
import Reveal from './Reveal.jsx'

const features = [
  {
    icon: truck,
    title: 'Next day as standard',
    text: 'Order before 3pm and receive studio-packed pieces the very next day across the UK.',
  },
  {
    icon: tools,
    title: 'Made by true artisans',
    text: 'Handcrafted in small batches by independent ceramicists and timber workshops.',
  },
  {
    icon: leaf,
    title: 'Recycled packaging',
    text: 'We ship exclusively in 100% recycled moulded pulp and unbleached paperboard.',
  },
]

export default function Features() {
  return (
    <div className="grid-3">
      {features.map((f, i) => (
        <Reveal key={f.title} delay={i * 120} className="card feature-card">
          <img src={f.icon} alt="" width="40" height="40" />
          <h3>{f.title}</h3>
          <p>{f.text}</p>
        </Reveal>
      ))}
    </div>
  )
}
