import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import AnimatedBackground from '../components/AnimatedBackground'
import WelcomeSection from '../components/WelcomeSection'
import StatisticsCards from '../components/StatisticsCards'
import DocumentUpload from '../components/DocumentUpload'
import DocumentList from '../components/DocumentList'
import DocumentDetailsModal from '../components/DocumentDetailsModal'
import ChatWindow from '../components/ChatWindow'
import { useAuth } from '../context/AuthContext'
import { extractErrorMessage } from '../services/authService'
import { deleteDocument, fetchDocuments, uploadDocuments } from '../services/documentService'
import {
  askQuestion,
  deleteConversation,
  fetchConversationMessages,
  fetchConversations,
} from '../services/chatService'
import './Dashboard.css'

export default function Dashboard() {
  const navigate = useNavigate()
  const { logout, clearSession } = useAuth()

  const [activeSection, setActiveSection] = useState('dashboard')
  const [docs, setDocs] = useState([])
  const [selected, setSelected] = useState([])
  const [question, setQuestion] = useState('')
  const [chat, setChat] = useState([])
  const [conversationId, setConversationId] = useState(null)
  const [conversations, setConversations] = useState([])
  const [refreshingDocs, setRefreshingDocs] = useState(false)
  const [refreshingConvs, setRefreshingConvs] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [chatError, setChatError] = useState('')
  const [toast, setToast] = useState('')
  const [docToDelete, setDocToDelete] = useState(null)
  const [docToInspect, setDocToInspect] = useState(null)

  const docsRef = useRef(null)
  const chatRef = useRef(null)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3200)
  }

  const handleAuthError = (err) => {
    if (err?.response?.status === 401) {
      clearSession()
      navigate('/login', { replace: true })
      return true
    }
    return false
  }

  const loadDocs = async () => {
    setRefreshingDocs(true)
    try {
      const data = await fetchDocuments()
      setDocs(data)
    } catch (err) {
      if (!handleAuthError(err)) {
        showToast(extractErrorMessage(err))
      }
    } finally {
      setRefreshingDocs(false)
    }
  }

  const loadConversations = async () => {
    setRefreshingConvs(true)
    try {
      const data = await fetchConversations()
      setConversations(data)
    } catch (err) {
      if (!handleAuthError(err)) {
        showToast(extractErrorMessage(err))
      }
    } finally {
      setRefreshingConvs(false)
    }
  }

  useEffect(() => {
    loadDocs()
    loadConversations()
  }, [])

  const handleNavigate = (section) => {
    setActiveSection(section)
    if (section === 'documents') {
      docsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (section === 'chat') {
      chatRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleLogout = async () => {
    setBusy(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setBusy(false)
    }
  }

  const handleUpload = async (files, onProgress) => {
    setUploading(true)
    try {
      await uploadDocuments(files, onProgress)
      await loadDocs()
      showToast('Documents uploaded successfully.')
      return true
    } catch (err) {
      if (!handleAuthError(err)) {
        showToast(extractErrorMessage(err))
      }
      return false
    } finally {
      setUploading(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!docToDelete) return
    setBusy(true)
    try {
      await deleteDocument(docToDelete.id)
      setSelected((prev) => prev.filter((id) => id !== docToDelete.id))
      await loadDocs()
      showToast(`Deleted "${docToDelete.file_name}".`)
    } catch (err) {
      if (!handleAuthError(err)) {
        showToast(extractErrorMessage(err))
      }
    } finally {
      setBusy(false)
      setDocToDelete(null)
    }
  }

  const handleToggleDoc = (docId) => {
    setSelected((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    )
  }

  const handleAsk = async (e) => {
    e.preventDefault()
    if (asking || !selected.length || !question.trim()) return

    setAsking(true)
    setChatError('')
    try {
      const data = await askQuestion({
        question: question.trim(),
        documentIds: selected,
        conversationId,
      })
      setChat((prev) => [...prev, { question: question.trim(), ...data }])
      setConversationId(data.conversation_id)
      loadConversations()
      setQuestion('')
    } catch (err) {
      if (!handleAuthError(err)) {
        setChatError(extractErrorMessage(err))
      }
    } finally {
      setAsking(false)
    }
  }

  const handleSelectConversation = async (convId) => {
    try {
      const data = await fetchConversationMessages(convId)
      const pairs = []
      let pendingQ = null
      for (const m of data.messages || []) {
        if (m.role === 'user') {
          pendingQ = m.message
        } else if (m.role === 'assistant') {
          pairs.push({
            question: pendingQ || '',
            answer: m.message,
            sources: m.sources || [],
          })
          pendingQ = null
        }
      }
      setConversationId(convId)
      setChat(pairs)
      setChatError('')
    } catch (err) {
      if (!handleAuthError(err)) {
        showToast(extractErrorMessage(err))
      }
    }
  }

  const handleDeleteConversation = async (convId) => {
    try {
      await deleteConversation(convId)
      setConversations((prev) => prev.filter((c) => c.id !== convId))
      if (conversationId === convId) {
        setConversationId(null)
        setChat([])
      }
      showToast('Conversation deleted.')
    } catch (err) {
      if (!handleAuthError(err)) {
        showToast(extractErrorMessage(err))
      }
    }
  }

  return (
    <div className="dm-dashboard">
      <AnimatedBackground />
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        busy={busy}
      />

      <main className="dm-main">
        <WelcomeSection />
        <StatisticsCards docs={docs} conversationCount={conversations.length} />

        <div className="dm-workspace-grid">
          <div className="dm-left-col" ref={docsRef}>
            <DocumentUpload onUpload={handleUpload} busy={uploading} />
            <DocumentList
              docs={docs}
              selected={selected}
              onToggle={handleToggleDoc}
              onSelectAll={(ids) => setSelected(ids)}
              onClearSelection={() => setSelected([])}
              onInspect={(doc) => setDocToInspect(doc)}
              onDelete={(doc) => setDocToDelete(doc)}
              onRefresh={loadDocs}
              refreshing={refreshingDocs}
              busy={busy || uploading}
            />
          </div>

          <div ref={chatRef}>
            <ChatWindow
              chat={chat}
              question={question}
              setQuestion={setQuestion}
              onAsk={handleAsk}
              onRetry={() => handleAsk({ preventDefault: () => {} })}
              onClearChat={() => {
                setChat([])
                setConversationId(null)
                setChatError('')
              }}
              conversations={conversations}
              activeConversationId={conversationId}
              onSelectConversation={handleSelectConversation}
              onDeleteConversation={handleDeleteConversation}
              onRefreshConversations={loadConversations}
              refreshingConversations={refreshingConvs}
              selectedCount={selected.length}
              asking={asking}
              error={chatError}
            />
          </div>
        </div>
      </main>

      {docToDelete && (
        <div className="dm-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-title">
          <div className="dm-modal">
            <h4 id="delete-title">Delete document?</h4>
            <p>
              Are you sure you want to delete <strong>{docToDelete.file_name}</strong>? This action
              cannot be undone.
            </p>
            <div className="dm-modal-actions">
              <button
                type="button"
                className="dm-modal-cancel"
                onClick={() => setDocToDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="dm-modal-confirm"
                onClick={handleConfirmDelete}
                disabled={busy}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {docToInspect && (
        <DocumentDetailsModal
          doc={docToInspect}
          onClose={() => setDocToInspect(null)}
          onReprocessed={loadDocs}
        />
      )}

      {toast && (
        <div className="dm-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  )
}
