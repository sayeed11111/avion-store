import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container not-found">
      <span className="eyebrow">404</span>
      <h1>This piece has left the studio</h1>
      <p className="lead">The page you are looking for does not exist or was moved.</p>
      <div className="btn-row">
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link to="/shop" className="btn btn-light">
          Browse products
        </Link>
      </div>
    </div>
  )
}
