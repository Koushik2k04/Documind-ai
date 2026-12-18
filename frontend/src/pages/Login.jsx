import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Brain,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AnimatedBackground from '../components/AnimatedBackground'
import { extractErrorMessage } from '../services/authService'
import './Login.css'

const PARTICLES = [
  { id: 1, top: '14%', left: '12%', delay: 0 },
  { id: 2, top: '26%', left: '42%', delay: 0.8 },
  { id: 3, top: '68%', left: '18%', delay: 1.4 },
  { id: 4, top: '80%', left: '52%', delay: 0.4 },
  { id: 5, top: '22%', left: '78%', delay: 1.1 },
  { id: 6, top: '64%', left: '86%', delay: 1.7 },
]

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const prefersReducedMotion = useReducedMotion()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    const trimmedIdentifier = identifier.trim()
    if (!trimmedIdentifier || !password) {
      setError('Please enter both your email/username and password.')
      return
    }

    setLoading(true)
    setError('')
    try {
      await login({ identifier: trimmedIdentifier, password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <AnimatedBackground />
      <div className="login-bg-grid" aria-hidden="true" />

      <motion.div
        className="login-orb login-orb-purple"
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { scale: [1, 1.1, 1], opacity: [0.4, 0.55, 0.4] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="login-orb login-orb-blue"
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { scale: [1.05, 0.95, 1.05], opacity: [0.35, 0.5, 0.35] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />

      {!prefersReducedMotion && (
        <div className="login-particles" aria-hidden="true">
          {PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              className="login-particle"
              style={{ top: p.top, left: p.left }}
              animate={{ y: [-8, 10, -8], opacity: [0.3, 0.9, 0.3] }}
              transition={{ duration: 4.5, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </div>
      )}

      <div className="login-container">
        <motion.section
          className="login-brand-section"
          initial={prefersReducedMotion ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <div className="brand-top">
            <div className="brand-logo">
              <span className="brand-logo-icon" aria-hidden="true">
                <Brain size={20} />
              </span>
              <span>DocuMind AI</span>
            </div>
          </div>

          <h1 className="brand-heading">
            Your Documents.
            <br />
            <span className="brand-gradient-text">One Intelligent</span> Conversation.
          </h1>

          <p className="brand-description">
            Upload, understand and explore your documents with the power of AI. Get instant answers,
            intelligent summaries and deeper insights.
          </p>

          <div className="ai-visual-wrapper" aria-hidden="true">
            <motion.div
              className="ai-ring ai-ring-outer"
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="ai-ring ai-ring-inner"
              animate={prefersReducedMotion ? undefined : { rotate: -360 }}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="ai-core"
              animate={prefersReducedMotion ? undefined : { scale: [1, 1.08, 1] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Brain size={36} color="#ffffff" />
            </motion.div>
          </div>

          <div className="brand-features">
            <div className="feature-pill">
              <FileText size={16} aria-hidden="true" />
              <span>Multi-format document support</span>
            </div>
            <div className="feature-pill">
              <Sparkles size={16} aria-hidden="true" />
              <span>Intelligent AI-powered answers</span>
            </div>
            <div className="feature-pill">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Secure document management</span>
            </div>
          </div>
        </motion.section>

        <motion.main
          className="login-card"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: 'easeOut' }}
        >
          <button
            type="button"
            className="auth-back-btn"
            title="Go Back"
            aria-label="Back to Home"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="login-card-header">
            <h2>Welcome Back</h2>
            <p>Sign in to continue your AI journey.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="input-group">
              <label htmlFor="identifier">Email or Username</label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={18} aria-hidden="true" />
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter your email or username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={18} aria-hidden="true" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-meta-row">
              <Link className="text-link" to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  className="login-error"
                  role="alert"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              className="signin-button"
              disabled={loading}
              whileHover={prefersReducedMotion || loading ? undefined : { scale: 1.015 }}
              whileTap={prefersReducedMotion || loading ? undefined : { scale: 0.985 }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" aria-hidden="true" />
                  <span>Signing In…</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </>
              )}
            </motion.button>
          </form>

          <p className="login-divider">
            Don&apos;t have an account?{' '}
            <Link className="text-link" to="/register">
              Create Account
            </Link>
          </p>
        </motion.main>
      </div>
    </div>
  )
}
