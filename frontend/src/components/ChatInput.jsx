import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUp, Loader2 } from 'lucide-react'
import './ChatInput.css'

export default function ChatInput({ question, setQuestion, onSubmit, selectedCount, busy }) {
  const prefersReducedMotion = useReducedMotion()
  const canSend = !busy && selectedCount > 0 && question.trim().length > 0

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (canSend) onSubmit(e)
    }
  }

  return (
    <div className="dm-chat-input-wrap">
      <form className="dm-chat-form" onSubmit={onSubmit}>
        <textarea
          aria-label="Ask a question"
          placeholder="Ask a question about your selected documents..."
          maxLength={2000}
          rows={2}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!!busy}
        />
        <motion.button
          type="submit"
          className="dm-send-btn"
          aria-label="Send question"
          disabled={!canSend}
          whileHover={prefersReducedMotion || !canSend ? undefined : { scale: 1.05 }}
          whileTap={prefersReducedMotion || !canSend ? undefined : { scale: 0.95 }}
        >
          {busy ? <Loader2 size={18} className="dm-spin" /> : <ArrowUp size={18} />}
        </motion.button>
      </form>
      <div className="dm-input-hint">
        <span>
          {selectedCount > 0
            ? `${selectedCount} completed document${selectedCount > 1 ? 's' : ''} selected`
            : 'Select at least one completed document to ask a question'}
        </span>
        <span>Enter to send · Shift+Enter for new line</span>
      </div>
    </div>
  )
}
