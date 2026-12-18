import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Brain, History, Plus, RotateCcw, Trash2 } from 'lucide-react'
import ChatInput from './ChatInput'
import ChatMessage from './ChatMessage'
import LoadingIndicator from './LoadingIndicator'
import RefreshButton from './RefreshButton'
import SuggestedQuestions from './SuggestedQuestions'
import './ChatWindow.css'

export default function ChatWindow({
  chat,
  question,
  setQuestion,
  onAsk,
  onRetry,
  onClearChat,
  conversations = [],
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onRefreshConversations,
  refreshingConversations,
  selectedCount,
  asking,
  error,
}) {
  const prefersReducedMotion = useReducedMotion()
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [chat.length, asking])

  return (
    <section className="dm-chat-panel" aria-label="AI Document Assistant">
      <div className="dm-chat-header">
        <div className="dm-chat-title">
          <div className="dm-chat-avatar" aria-hidden="true">
            <Brain size={19} />
          </div>
          <div>
            <h3>AI Document Assistant</h3>
            <span className="dm-chat-status">
              <span className="dm-online-dot" aria-hidden="true" />
              Ready to answer
            </span>
          </div>
        </div>

        <div className="dm-chat-header-actions">
          <span className="dm-selected-badge">{selectedCount} selected</span>
          {onRefreshConversations && (
            <RefreshButton
              onClick={onRefreshConversations}
              loading={refreshingConversations}
              label=""
              title="Refresh chat history"
            />
          )}
          <button type="button" className="dm-clear-chat-btn" onClick={onClearChat} title="New conversation">
            <Plus size={13} aria-hidden="true" />
            New Chat
          </button>
        </div>
      </div>

      {conversations.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.55rem 1.25rem',
            borderBottom: '1px solid rgba(118, 87, 255, 0.18)',
            overflowX: 'auto',
            background: 'rgba(8, 11, 26, 0.45)',
          }}
          aria-label="Saved conversations"
        >
          <History size={14} color="#aab4d0" style={{ flexShrink: 0 }} aria-hidden="true" />
          {conversations.map((conv) => {
            const isActive = conv.id === activeConversationId
            return (
              <div
                key={conv.id}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  borderRadius: 999,
                  border: `1px solid ${isActive ? '#37d5ff' : 'rgba(255,255,255,0.14)'}`,
                  background: isActive ? 'rgba(118, 87, 255, 0.25)' : 'rgba(255,255,255,0.05)',
                  padding: '0.2rem 0.5rem',
                  flexShrink: 0,
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectConversation?.(conv.id)}
                  style={{
                    background: 'transparent',
                    border: 0,
                    color: isActive ? '#37d5ff' : '#e2e8f0',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    maxWidth: 160,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={conv.title}
                >
                  {conv.title}
                </button>
                {onDeleteConversation && (
                  <button
                    type="button"
                    onClick={() => onDeleteConversation(conv.id)}
                    aria-label={`Delete ${conv.title}`}
                    title="Delete conversation"
                    style={{
                      background: 'transparent',
                      border: 0,
                      color: '#aab4d0',
                      cursor: 'pointer',
                      padding: 2,
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div className="dm-chat-body">
        {chat.length === 0 && !asking ? (
          <div className="dm-chat-empty">
            <motion.div
              className="dm-empty-brain"
              animate={prefersReducedMotion ? undefined : { scale: [1, 1.06, 1] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
            >
              <Brain size={32} />
            </motion.div>
            <h4>Ask Anything About Your Documents</h4>
            <p>
              Your AI assistant is ready to understand your documents and find the answers you need.
            </p>
            <SuggestedQuestions onSelect={(text) => setQuestion(text)} />
          </div>
        ) : (
          <>
            {chat.map((item, idx) => (
              <ChatMessage key={idx} item={item} />
            ))}
            {asking && <LoadingIndicator />}
          </>
        )}

        {error && (
          <div className="dm-upload-status error" role="alert" style={{ justifyContent: 'space-between' }}>
            <span>{error}</span>
            {onRetry && (
              <button type="button" className="dm-mini-btn" onClick={onRetry} disabled={asking}>
                Retry
              </button>
            )}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <ChatInput
        question={question}
        setQuestion={setQuestion}
        onSubmit={onAsk}
        selectedCount={selectedCount}
        busy={asking}
      />
    </section>
  )
}
