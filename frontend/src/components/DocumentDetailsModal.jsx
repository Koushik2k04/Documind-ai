import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Copy, Layers, RefreshCw, Search, X } from 'lucide-react'
import {
  fetchDocumentChunks,
  fetchProcessingDetails,
  reprocessDocument,
} from '../services/documentService'
import { extractErrorMessage } from '../services/authService'

export default function DocumentDetailsModal({ doc, onClose, onReprocessed }) {
  const [details, setDetails] = useState(null)
  const [chunksData, setChunksData] = useState({ total: 0, page: 1, page_size: 10, items: [] })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [reprocessing, setReprocessing] = useState(false)
  const [error, setError] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [copiedId, setCopiedId] = useState(null)

  const loadAll = async (targetPage = page, targetSearch = search) => {
    setLoading(true)
    setError('')
    try {
      const [det, ch] = await Promise.all([
        fetchProcessingDetails(doc.id),
        fetchDocumentChunks(doc.id, { page: targetPage, pageSize: 10, search: targetSearch }),
      ])
      setDetails(det)
      setChunksData(ch)
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll(1, '')
  }, [doc.id])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    loadAll(1, search)
  }

  const handlePageChange = (nextPage) => {
    setPage(nextPage)
    loadAll(nextPage, search)
  }

  const handleReprocess = async () => {
    setReprocessing(true)
    setError('')
    try {
      await reprocessDocument(doc.id)
      await loadAll(1, search)
      onReprocessed?.()
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setReprocessing(false)
    }
  }

  const copyChunk = async (chunk) => {
    await navigator.clipboard.writeText(chunk.chunk_text)
    setCopiedId(chunk.id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  const totalPages = Math.max(1, Math.ceil(chunksData.total / chunksData.page_size))

  return (
    <div className="dm-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="doc-details-title">
      <div className="dm-modal" style={{ maxWidth: 860, maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <h4 id="doc-details-title" style={{ margin: 0 }}>{doc.file_name}</h4>
            <span className="doc-meta">Document Processing Details &amp; Chunk Explorer</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="dm-mini-btn" onClick={onClose} title="Go Back">
              <ArrowLeft size={13} style={{ marginRight: 4 }} />
              Back
            </button>
            <button type="button" className="dm-mini-btn" onClick={handleReprocess} disabled={reprocessing}>
              <RefreshCw size={13} style={{ marginRight: 4 }} />
              {reprocessing ? 'Reprocessing…' : 'Reprocess'}
            </button>
            <button type="button" className="dm-mini-btn" onClick={onClose} aria-label="Close">
              <X size={15} />
            </button>
          </div>
        </div>

        {error && <div className="dm-upload-status error">{error}</div>}
        {loading && !details ? (
          <p className="doc-meta">Loading processing details…</p>
        ) : details ? (
          <>
            <div className="dm-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', marginBottom: '1rem' }}>
              <div className="dm-stat-card">
                <div className="dm-stat-info">
                  <span className="dm-stat-value">{details.document.extracted_text_length}</span>
                  <span className="dm-stat-label">Extracted Chars ({details.document.unit_count} units)</span>
                </div>
              </div>
              <div className="dm-stat-card">
                <div className="dm-stat-info">
                  <span className="dm-stat-value">{details.chunking.total_chunks}</span>
                  <span className="dm-stat-label">Chunks ({details.chunking.configured_chunk_size}/{details.chunking.configured_chunk_overlap} tok)</span>
                </div>
              </div>
              <div className="dm-stat-card">
                <div className="dm-stat-info">
                  <span className="dm-stat-value">{details.chunking.avg_chunk_tokens}</span>
                  <span className="dm-stat-label">Avg Tokens (min {details.chunking.min_chunk_tokens} / max {details.chunking.max_chunk_tokens})</span>
                </div>
              </div>
              <div className="dm-stat-card">
                <div className="dm-stat-info">
                  <span className="dm-stat-value">{details.embedding.faiss_indexed_vectors}</span>
                  <span className="dm-stat-label">FAISS Vectors ({details.embedding.embedding_dimensions}d)</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.1rem' }}>
              {['extraction', 'chunking', 'embedding', 'indexing'].map((stage) => {
                const status = details.document[`${stage}_status`] || details.document.processing_status
                return (
                  <span key={stage} className={`dm-status-badge dm-status-${status === 'completed' ? 'completed' : status === 'failed' ? 'failed' : 'processing'}`}>
                    {stage}: {status}
                  </span>
                )
              })}
            </div>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Layers size={16} /> Explore Document Chunks ({chunksData.total})
                </h4>
                <form onSubmit={handleSearch} className="dm-search-box" style={{ minWidth: 240 }}>
                  <Search size={14} />
                  <input
                    type="search"
                    placeholder="Search chunk text…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </form>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {chunksData.items.map((c) => {
                  const isExpanded = expandedId === c.id
                  const loc = c.page_number
                    ? `Page ${c.page_number}`
                    : c.slide_number
                      ? `Slide ${c.slide_number}`
                      : c.sheet_name
                        ? `Sheet ${c.sheet_name}`
                        : c.section_heading || `Part ${c.chunk_index + 1}`
                  return (
                    <div key={c.id} className="dm-doc-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <div className="dm-doc-meta" style={{ marginTop: 0 }}>
                          <strong>#{c.chunk_index + 1}</strong>
                          <span>· {loc}</span>
                          <span>· {c.token_count} tokens</span>
                          <span className="dm-status-badge dm-status-completed">
                            {c.indexed_in_faiss ? 'FAISS Indexed' : c.embedding_status}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button type="button" className="dm-mini-btn" onClick={() => copyChunk(c)}>
                            {copiedId === c.id ? <Check size={13} /> : <Copy size={13} />}
                          </button>
                          <button type="button" className="dm-mini-btn" onClick={() => setExpandedId(isExpanded ? null : c.id)}>
                            {isExpanded ? 'Collapse' : 'Expand'}
                          </button>
                        </div>
                      </div>
                      <div style={{ fontSize: '0.86rem', color: '#e2e8f0', lineHeight: 1.55, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                        {isExpanded || c.chunk_text.length <= 220
                          ? c.chunk_text
                          : `${c.chunk_text.slice(0, 220)}…`}
                      </div>
                    </div>
                  )
                })}
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.85rem' }}>
                  <button type="button" className="dm-mini-btn" disabled={page <= 1} onClick={() => handlePageChange(page - 1)}>
                    Previous
                  </button>
                  <span className="doc-meta">Page {page} of {totalPages}</span>
                  <button type="button" className="dm-mini-btn" disabled={page >= totalPages} onClick={() => handlePageChange(page + 1)}>
                    Next
                  </button>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
