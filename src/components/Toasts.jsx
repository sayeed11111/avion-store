import { useStore } from '../store/context.js'
import { CheckIcon, CloseIcon } from './Icons.jsx'

export default function Toasts() {
  const { toasts, dismissToast } = useStore()
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone}`}>
          {t.tone === 'success' && (
            <span className="toast-icon">
              <CheckIcon width={14} height={14} />
            </span>
          )}
          <span>{t.message}</span>
          <button type="button" onClick={() => dismissToast(t.id)} aria-label="Dismiss">
            <CloseIcon width={14} height={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
