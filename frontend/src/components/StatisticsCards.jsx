import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, File, FileText, MessageCircle } from 'lucide-react'
import { SUPPORTED_EXTENSIONS } from '../services/documentService'

function AnimatedCounter({ value }) {
  const prefersReducedMotion = useReducedMotion()
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplay(value)
      return
    }
    let frame
    const start = display
    const diff = value - start
    if (diff === 0) return
    const duration = 350
    const startTime = performance.now()

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1)
      setDisplay(Math.round(start + diff * progress))
      if (progress < 1) frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, prefersReducedMotion])

  return <span>{display}</span>
}

export default function StatisticsCards({ docs, conversationCount }) {
  const prefersReducedMotion = useReducedMotion()
  const totalDocs = docs.length
  const processedDocs = docs.filter((d) => d.status === 'completed').length

  const cards = [
    {
      label: 'Total Documents',
      value: totalDocs,
      icon: FileText,
      gradient: 'linear-gradient(135deg, #754cff 0%, #5b21b6 100%)',
    },
    {
      label: 'Processed Documents',
      value: processedDocs,
      icon: CheckCircle2,
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    },
    {
      label: 'AI Conversations',
      value: conversationCount,
      icon: MessageCircle,
      gradient: 'linear-gradient(135deg, #288aff 0%, #1d4ed8 100%)',
    },
    {
      label: 'Supported Formats',
      value: SUPPORTED_EXTENSIONS.length,
      icon: File,
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #288aff 100%)',
    },
  ]

  return (
    <section className="dm-stats-grid" aria-label="Dashboard statistics">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <motion.div
            key={card.label}
            className="dm-stat-card"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            whileHover={prefersReducedMotion ? undefined : { y: -3 }}
          >
            <div className="dm-stat-icon" style={{ background: card.gradient }} aria-hidden="true">
              <Icon size={20} color="#ffffff" />
            </div>
            <div className="dm-stat-info">
              <span className="dm-stat-value">
                <AnimatedCounter value={card.value} />
              </span>
              <span className="dm-stat-label">{card.label}</span>
            </div>
          </motion.div>
        )
      })}
    </section>
  )
}
