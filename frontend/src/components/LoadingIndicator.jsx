import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'

const MESSAGES = [
  'Analyzing your documents…',
  'Retrieving relevant information…',
  'Generating your answer…',
]

export default function LoadingIndicator() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % MESSAGES.length)
    }, 1800)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="dm-loading-indicator" role="status" aria-live="polite">
      <Loader2 size={16} className="dm-spin" aria-hidden="true" />
      <span>{MESSAGES[index]}</span>
    </div>
  )
}
