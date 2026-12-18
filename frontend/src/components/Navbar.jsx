import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Brain, FileText, LayoutDashboard, LogOut, Menu, MessageSquare, User, X } from 'lucide-react'
import './Navbar.css'

export default function Navbar({ activeSection, onNavigate, onLogout, busy }) {
  const prefersReducedMotion = useReducedMotion()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleNav = (section) => {
    setMobileOpen(false)
    onNavigate(section)
  }

  return (
    <motion.header
      className="dm-navbar"
      initial={prefersReducedMotion ? false : { y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="dm-navbar-inner">
        <div className="dm-brand">
          <div className="dm-brand-icon" aria-hidden="true">
            <Brain size={21} />
          </div>
          <div className="dm-brand-text">
            <h1>DocuMind AI</h1>
            <span>Intelligent Document Workspace</span>
          </div>
        </div>

        <nav className={`dm-nav-links ${mobileOpen ? 'open' : ''}`} aria-label="Primary">
          <button
            type="button"
            className={`dm-nav-link ${activeSection === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleNav('dashboard')}
          >
            <LayoutDashboard size={16} aria-hidden="true" />
            Dashboard
          </button>
          <button
            type="button"
            className={`dm-nav-link ${activeSection === 'documents' ? 'active' : ''}`}
            onClick={() => handleNav('documents')}
          >
            <FileText size={16} aria-hidden="true" />
            Documents
          </button>
          <button
            type="button"
            className={`dm-nav-link ${activeSection === 'chat' ? 'active' : ''}`}
            onClick={() => handleNav('chat')}
          >
            <MessageSquare size={16} aria-hidden="true" />
            Chat
          </button>
        </nav>

        <div className="dm-nav-right">
          <div className="dm-avatar" title="Authenticated User" aria-label="User profile">
            <User size={16} />
          </div>
          <button type="button" className="dm-logout-btn" onClick={onLogout} disabled={!!busy}>
            <LogOut size={15} aria-hidden="true" />
            <span>Logout</span>
          </button>
          <button
            type="button"
            className="dm-mobile-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </motion.header>
  )
}
