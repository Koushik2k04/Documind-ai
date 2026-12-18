import { Sparkles } from 'lucide-react'

const SUGGESTIONS = [
  'Summarize my selected documents.',
  'What are the main topics?',
  'Find the most important information.',
  'Compare the selected documents.',
]

export default function SuggestedQuestions({ onSelect }) {
  return (
    <div className="dm-suggestions-grid">
      {SUGGESTIONS.map((text) => (
        <button
          key={text}
          type="button"
          className="dm-suggestion-card"
          onClick={() => onSelect(text)}
        >
          <Sparkles size={15} aria-hidden="true" />
          <span>{text}</span>
        </button>
      ))}
    </div>
  )
}
