import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import DocumentCard from './DocumentCard'
import RefreshButton from './RefreshButton'
import './DocumentList.css'

const FILTERS = [
  { id: 'all', label: 'All Documents' },
  { id: 'pdf', label: 'PDF' },
  { id: 'word', label: 'Word' },
  { id: 'excel', label: 'Excel' },
  { id: 'ppt', label: 'PowerPoint' },
  { id: 'text', label: 'Text Files' },
  { id: 'completed', label: 'Completed' },
  { id: 'processing', label: 'Processing' },
  { id: 'failed', label: 'Failed' },
]

function matchesFilter(doc, filter) {
  const ext = doc.file_name.split('.').pop()?.toLowerCase() || ''
  switch (filter) {
    case 'pdf':
      return ext === 'pdf'
    case 'word':
      return ['doc', 'docx'].includes(ext)
    case 'excel':
      return ['xls', 'xlsx', 'csv'].includes(ext)
    case 'ppt':
      return ['ppt', 'pptx'].includes(ext)
    case 'text':
      return ['txt', 'md', 'rtf'].includes(ext)
    case 'completed':
      return doc.status === 'completed'
    case 'processing':
      return doc.status === 'processing' || doc.status === 'uploaded'
    case 'failed':
      return doc.status === 'failed'
    default:
      return true
  }
}

export default function DocumentList({
  docs,
  selected,
  onToggle,
  onSelectAll,
  onClearSelection,
  onInspect,
  onDelete,
  onRefresh,
  refreshing,
  busy,
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filteredDocs = useMemo(() => {
    const query = search.trim().toLowerCase()
    return docs.filter((doc) => {
      const matchesName = !query || doc.file_name.toLowerCase().includes(query)
      return matchesName && matchesFilter(doc, filter)
    })
  }, [docs, search, filter])

  const completedIds = useMemo(
    () => docs.filter((d) => d.status === 'completed').map((d) => d.id),
    [docs]
  )

  return (
    <section className="dm-doc-panel" aria-label="Document management">
      <div className="dm-doc-toolbar">
        <div className="dm-doc-title-row">
          <h3>Your Documents ({docs.length})</h3>
          <div className="dm-select-actions">
            {onRefresh && (
              <RefreshButton onClick={onRefresh} loading={refreshing} label="" title="Refresh documents" />
            )}
            {completedIds.length > 0 && (
              <button
                type="button"
                className="dm-mini-btn"
                onClick={() => onSelectAll(completedIds)}
              >
                Select all
              </button>
            )}
            {selected.length > 0 && (
              <button type="button" className="dm-mini-btn" onClick={onClearSelection}>
                Clear ({selected.length})
              </button>
            )}
          </div>
        </div>

        <div className="dm-search-box">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search documents by name…"
            aria-label="Search documents"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="dm-filter-pills" role="tablist" aria-label="Document filters">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`dm-filter-pill ${filter === f.id ? 'active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="dm-doc-list">
        {filteredDocs.length === 0 ? (
          <div className="dm-doc-empty">
            {docs.length === 0
              ? 'No documents uploaded yet. Upload files above to get started.'
              : 'No documents match your current search or filter.'}
          </div>
        ) : (
          filteredDocs.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              isSelected={selected.includes(doc.id)}
              onToggle={onToggle}
              onInspect={onInspect}
              onDelete={onDelete}
              busy={busy}
            />
          ))
        )}
      </div>
    </section>
  )
}
