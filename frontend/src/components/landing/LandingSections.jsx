import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Brain,
  Database,
  Layers,
  MessageSquare,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'

const FEATURES = [
  { icon: Zap, title: 'Multi-Format Support', desc: 'PDF, DOCX, PPTX, XLSX and more' },
  { icon: Search, title: 'Smart Search', desc: 'Find exactly what you need with AI' },
  { icon: MessageSquare, title: 'AI Chat Assistant', desc: 'Get accurate answers with sources' },
  { icon: ShieldCheck, title: 'Secure & Private', desc: 'Your data, always yours' },
]

const STEPS = [
  { num: 1, title: 'Upload Documents', desc: 'Drag and drop PDF, Word, Excel, PowerPoint, or text files.' },
  { num: 2, title: 'Extract & Chunk', desc: 'Token-aware recursive splitting preserves page and slide metadata.' },
  { num: 3, title: 'Embed & Index', desc: '384-d Sentence Transformer vectors indexed in FAISS.' },
  { num: 4, title: 'Ask Questions', desc: 'Google Gemini generates grounded answers with source citations.' },
]

const TECH = [
  { name: 'React.js', role: 'Interactive Frontend' },
  { name: 'Python', role: 'Core Runtime' },
  { name: 'FastAPI', role: 'High-Speed REST API' },
  { name: 'MySQL', role: 'Relational Storage' },
  { name: 'Google Gemini', role: 'Generative AI LLM' },
  { name: 'LangChain', role: 'Text Splitting' },
  { name: 'Sentence Transformers', role: '384-d Embeddings' },
  { name: 'FAISS', role: 'Vector Similarity Search' },
]

export function FeatureCards() {
  const prefersReducedMotion = useReducedMotion()
  return (
    <div id="features" className="lp-features-grid">
      {FEATURES.map(({ icon: Icon, title, desc }, i) => (
        <motion.div
          key={title}
          className="lp-glass-card"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: i * 0.06 }}
          whileHover={prefersReducedMotion ? undefined : { y: -4 }}
        >
          <div className="lp-feature-icon" aria-hidden="true">
            <Icon size={20} />
          </div>
          <h3>{title}</h3>
          <p>{desc}</p>
        </motion.div>
      ))}
    </div>
  )
}

export function AboutSection() {
  return (
    <section id="about" className="lp-section">
      <div className="lp-container">
        <div className="lp-section-header">
          <h2>Turn Documents Into Intelligence</h2>
          <p>
            DocuMind AI transforms static documents into an interactive knowledge experience using
            Generative AI and Retrieval-Augmented Generation.
          </p>
        </div>
        <div className="lp-grid-3">
          <div className="lp-glass-card">
            <div className="lp-feature-icon"><Layers size={20} /></div>
            <h3>Intelligent Document Processing</h3>
            <p>Extracts text and preserves page numbers, slide numbers, and sheet names.</p>
          </div>
          <div className="lp-glass-card">
            <div className="lp-feature-icon"><Database size={20} /></div>
            <h3>Semantic Search</h3>
            <p>Retrieves the most relevant document chunks using FAISS vector similarity.</p>
          </div>
          <div className="lp-glass-card">
            <div className="lp-feature-icon"><Sparkles size={20} /></div>
            <h3>Context-Aware AI Answers</h3>
            <p>Generates accurate responses grounded strictly in your selected documents.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HowItWorks() {
  return (
    <section className="lp-section">
      <div className="lp-container">
        <div className="lp-section-header">
          <h2>How It Works</h2>
          <p>Four streamlined stages from raw document to intelligent conversation.</p>
        </div>
        <div className="lp-grid-4">
          {STEPS.map((s) => (
            <div key={s.num} className="lp-glass-card">
              <span className="lp-step-num">{s.num}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FinalCTA() {
  return (
    <section id="contact" className="lp-section">
      <div className="lp-container">
        <div className="lp-cta-box">
          <h2>Ready to Make Your Documents Intelligent?</h2>
          <p>Start exploring your documents with the power of AI.</p>
          <Link to="/register" className="lp-btn-primary lp-cta-lg">
            <Rocket size={18} /> Get Started for Free
          </Link>
        </div>
      </div>
    </section>
  )
}

export function LandingFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-container lp-footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f8faff', fontWeight: 700 }}>
          <Brain size={18} color="#37d5ff" />
          <span>DocuMind AI</span>
        </div>
        <span>Multi-Format Intelligent AI Document Chatbot · Generative AI &amp; RAG</span>
        <span>© {new Date().getFullYear()} DocuMind AI</span>
      </div>
    </footer>
  )
}
