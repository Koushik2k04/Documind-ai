import { motion, useReducedMotion } from 'framer-motion'
import { Brain, FileSpreadsheet, FileText, Presentation, Sparkles } from 'lucide-react'

export default function WelcomeSection() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.section
      className="dm-welcome"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <div className="dm-welcome-content">
        <h2>Your Documents, Now Intelligent.</h2>
        <p>
          Upload your documents, ask questions, discover insights and let AI do the thinking.
        </p>
      </div>

      <div className="dm-welcome-visual" aria-hidden="true">
        <motion.div
          className="dm-welcome-orb"
          animate={prefersReducedMotion ? undefined : { scale: [1, 1.08, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Brain size={38} color="#ffffff" />
        </motion.div>

        <motion.span
          className="dm-float-doc dm-float-doc-1"
          animate={prefersReducedMotion ? undefined : { y: [-5, 5, -5] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <FileText size={16} />
        </motion.span>
        <motion.span
          className="dm-float-doc dm-float-doc-2"
          animate={prefersReducedMotion ? undefined : { y: [5, -5, 5] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <FileSpreadsheet size={16} />
        </motion.span>
        <motion.span
          className="dm-float-doc dm-float-doc-3"
          animate={prefersReducedMotion ? undefined : { y: [-4, 6, -4] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Presentation size={16} />
        </motion.span>
      </div>
    </motion.section>
  )
}
