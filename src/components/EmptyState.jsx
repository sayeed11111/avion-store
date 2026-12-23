export default function EmptyState({ onReset }) {
  return (
    <div className="empty-state card">
      <h3>No pieces match these filters</h3>
      <p className="muted">Try another category or clear the filters to see the whole studio.</p>
      <button type="button" className="btn btn-primary" onClick={onReset}>
        Show all pieces
      </button>
    </div>
  )
}
