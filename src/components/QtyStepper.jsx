import { MinusIcon, PlusIcon } from './Icons.jsx'

export default function QtyStepper({ value, onChange, min = 1, max = 99, label = 'Quantity' }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Decrease">
        <MinusIcon width={14} height={14} />
      </button>
      <span key={value} className="qty-value" aria-live="polite">
        {value}
      </span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase">
        <PlusIcon width={14} height={14} />
      </button>
    </div>
  )
}
