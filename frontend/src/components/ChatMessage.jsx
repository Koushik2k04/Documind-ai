import { motion, useReducedMotion } from 'framer-motion'
import { Bot } from 'lucide-react'

export default function ChatMessage({ item }) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      className="dm-msg-row"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="dm-msg-user">{item.question}</div>

      <div className="dm-msg-ai-wrap">
        <div className="dm-ai-msg-avatar" aria-hidden="true">
          <Bot size={16} />
        </div>
        <div className="dm-msg-ai">
          <div>{item.answer}</div>
        </div>
      </div>
    </motion.div>
  )
}
