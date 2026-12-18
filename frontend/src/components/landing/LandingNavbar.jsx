import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Brain, Home, Info, LogIn, Mail, Menu, Rocket, Star, X } from 'lucide-react'

export default function LandingNavbar({ active, onScrollTo }) {
  const [open, setOpen] = useState(false)

  const go = (id) => {
    setOpen(false)
    onScrollTo(id)
  }

  return (
    <header className="lp-nav">
      <div className="lp-nav-inner">
        <Link to="/" className="lp-brand" onClick={() => go('home')}>
          <span className="lp-brand-icon" aria-hidden="true">
            <Brain size={21} color="#ffffff" />
          </span>
          <span className="lp-brand-text">
            <strong>DocuMind AI</strong>
            <span>Intelligent Document Workspace</span>
          </span>
        </Link>

        <nav className={`lp-nav-links ${open ? 'open' : ''}`} aria-label="Landing navigation">
          <button type="button" className={`lp-nav-link ${active === 'home' ? 'active' : ''}`} onClick={() => go('home')}>
            <Home size={15} /> Home
          </button>
          <button type="button" className={`lp-nav-link ${active === 'features' ? 'active' : ''}`} onClick={() => go('features')}>
            <Star size={15} /> Features
          </button>
          <button type="button" className={`lp-nav-link ${active === 'about' ? 'active' : ''}`} onClick={() => go('about')}>
            <Info size={15} /> About
          </button>
          <button type="button" className={`lp-nav-link ${active === 'contact' ? 'active' : ''}`} onClick={() => go('contact')}>
            <Mail size={15} /> Contact
          </button>
        </nav>

        <div className="lp-nav-actions">
          <Link to="/login" className="lp-btn-ghost">
            <LogIn size={15} /> Login
          </Link>
          <Link to="/register" className="lp-btn-primary">
            <Rocket size={15} /> Get Started
          </Link>
        </div>

        <button
          type="button"
          className="lp-mobile-btn"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((p) => !p)}
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
    </header>
  )
}
