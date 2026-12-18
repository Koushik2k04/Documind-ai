import { motion, useReducedMotion } from 'framer-motion'
import { Brain, FileSpreadsheet, FileText, Presentation } from 'lucide-react'

const FLOATING_DOCS = [
  { label: 'PDF', cls: 'lp-doc-pdf', Icon: FileText, delay: 0 },
  { label: 'DOCX', cls: 'lp-doc-docx', Icon: FileText, delay: 0.6 },
  { label: 'XLSX', cls: 'lp-doc-xlsx', Icon: FileSpreadsheet, delay: 1.1 },
  { label: 'PPTX', cls: 'lp-doc-pptx', Icon: Presentation, delay: 0.4 },
  { label: 'TXT', cls: 'lp-doc-txt', Icon: FileText, delay: 0.9 },
]

export default function AIBrainScene() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className="lp-brain-stage" aria-hidden="true">
      <motion.div
        className="lp-brain-ring lp-brain-ring-1"
        animate={prefersReducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="lp-brain-ring lp-brain-ring-2"
        animate={prefersReducedMotion ? undefined : { rotate: -360 }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
      />

      <motion.div
        className="lp-brain-core"
        animate={prefersReducedMotion ? undefined : { y: [-6, 6, -6], scale: [1, 1.05, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Brain size={62} color="#ffffff" />
      </motion.div>

      <div className="lp-holo-platform" />

      {FLOATING_DOCS.map(({ label, cls, Icon, delay }) => (
        <motion.div
          key={label}
          className={`lp-float-doc ${cls}`}
          animate={prefersReducedMotion ? undefined : { y: [-6, 6, -6] }}
          transition={{ duration: 3.6, delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Icon size={15} />
          <span>{label}</span>
        </motion.div>
      ))}
    </div>
  )
}
