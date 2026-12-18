import { motion, useReducedMotion } from 'framer-motion'
import { Eye, FileSpreadsheet, FileText, Presentation, Trash2 } from 'lucide-react'

function getFileIcon(ext) {
  if (['xlsx', 'xls', 'csv'].includes(ext)) return FileSpreadsheet
  if (['pptx', 'ppt'].includes(ext)) return Presentation
  return FileText
}

export default function DocumentCard({ doc, isSelected, onToggle, onInspect, onDelete, busy }) {
  const prefersReducedMotion = useReducedMotion()
  const ext = doc.file_name.split('.').pop()?.toLowerCase() || ''
  const Icon = getFileIcon(ext)
  const canSelect = doc.status === 'completed'

  return (
    <motion.div
      className={`dm-doc-card ${isSelected ? 'selected' : ''}`}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
    >
      <label className="dm-doc-left">
        <input
          type="checkbox"
          disabled={!canSelect}
          checked={isSelected}
          onChange={() => onToggle(doc.id)}
          aria-label={`Select ${doc.file_name}`}
        />
        <span className="dm-doc-type-icon" aria-hidden="true">
          <Icon size={17} />
        </span>
        <div className="dm-doc-info">
          <div className="dm-doc-name" title={doc.file_name}>
            {doc.file_name}
          </div>
          <div className="dm-doc-meta">
            <span>{ext.toUpperCase()}</span>
            <span>·</span>
            <span>{Math.max(1, Math.ceil(doc.file_size / 1024))} KB</span>
            <span className={`dm-status-badge dm-status-${doc.status}`}>{doc.status}</span>
            {doc.error && <span title={doc.error}>· {doc.error}</span>}
          </div>
        </div>
      </label>

      <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
        <button
          type="button"
          className="dm-mini-btn"
          aria-label={`Inspect ${doc.file_name}`}
          title="View processing details & chunks"
          onClick={() => onInspect(doc)}
        >
          <Eye size={15} />
        </button>
        <button
          type="button"
          className="dm-delete-btn"
          aria-label={`Delete ${doc.file_name}`}
          title="Delete document"
          disabled={!!busy}
          onClick={() => onDelete(doc)}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </motion.div>
  )
}
