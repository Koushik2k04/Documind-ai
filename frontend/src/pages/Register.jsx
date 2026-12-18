import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import AnimatedBackground from '../components/AnimatedBackground'
import { extractErrorMessage } from '../services/authService'
import './Login.css'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({
    full_name: '',
    username: '',
    email: '',
    password: '',
    confirm_password: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')
    try {
      await register(form)
      navigate('/login', { replace: true })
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
      <main className="login-card" style={{ maxWidth: 440, width: '100%', zIndex: 1 }}>
        <button
          type="button"
          className="auth-back-btn"
          title="Go Back"
          aria-label="Back to Sign In"
          onClick={() => navigate('/login')}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="login-card-header">
          <h2>Create Account</h2>
          <p>Join DocuMind AI to chat with your documents.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="full_name">Full name</label>
            <div className="input-wrapper">
              <input id="full_name" name="full_name" type="text" placeholder="Full name" required value={form.full_name} onChange={handleChange} style={{ paddingLeft: '0.85rem' }} />
            </div>
          </div>
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <div className="input-wrapper">
              <input id="username" name="username" type="text" placeholder="Username" required value={form.username} onChange={handleChange} style={{ paddingLeft: '0.85rem' }} />
            </div>
          </div>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <div className="input-wrapper">
              <input id="email" name="email" type="email" placeholder="you@example.com" required value={form.email} onChange={handleChange} style={{ paddingLeft: '0.85rem' }} />
            </div>
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <input id="password" name="password" type="password" placeholder="At least 8 characters" required value={form.password} onChange={handleChange} style={{ paddingLeft: '0.85rem' }} />
            </div>
          </div>
          <div className="input-group">
            <label htmlFor="confirm_password">Confirm password</label>
            <div className="input-wrapper">
              <input id="confirm_password" name="confirm_password" type="password" placeholder="Confirm password" required value={form.confirm_password} onChange={handleChange} style={{ paddingLeft: '0.85rem' }} />
            </div>
          </div>

          {error && <div className="login-error" role="alert">{error}</div>}

          <button type="submit" className="signin-button" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="login-divider">
          Already have an account?{' '}
          <Link className="text-link" to="/login">
            Sign In
          </Link>
        </p>
      </main>
    </div>
  )
}
