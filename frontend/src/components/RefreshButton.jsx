import { RefreshCw } from 'lucide-react'

export default function RefreshButton({ onClick, loading = false, label = 'Refresh', title = 'Refresh' }) {
  return (
    <button
      type="button"
      className="dm-mini-btn"
      onClick={onClick}
      disabled={loading}
      title={title}
      aria-label={title}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', minHeight: 34 }}
    >
      <RefreshCw size={13} className={loading ? 'dm-spin' : ''} aria-hidden="true" />
      {label && <span>{loading ? 'Refreshing…' : label}</span>}
    </button>
  )
}
