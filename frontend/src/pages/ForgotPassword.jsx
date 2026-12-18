import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Lock, Mail } from 'lucide-react'
import AnimatedBackground from '../components/AnimatedBackground'
import { extractErrorMessage, resetPassword } from '../services/authService'
import './Login.css'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    if (!identifier.trim() || !newPassword || !confirmPassword) {
      setError('Please fill in all fields.')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')
    try {
      const data = await resetPassword({
        identifier: identifier.trim(),
        new_password: newPassword,
        confirm_password: confirmPassword,
      })
      setSuccess(data.message || 'Password updated successfully.')
      setNewPassword('')
      setConfirmPassword('')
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
          <h2>Reset Password</h2>
          <p>Enter your email or username and choose a new password.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="reset-identifier">Email or Username</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={18} aria-hidden="true" />
              <input
                id="reset-identifier"
                type="text"
                placeholder="Enter your email or username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="new-password">New Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} aria-hidden="true" />
              <input
                id="new-password"
                type="password"
                placeholder="At least 8 chars (upper, lower, digit, symbol)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="confirm-new-password">Confirm New Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} aria-hidden="true" />
              <input
                id="confirm-new-password"
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && <div className="login-error" role="alert">{error}</div>}
          {success && (
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.7rem 0.85rem',
                borderRadius: 10,
                background: 'rgba(16, 185, 129, 0.14)',
                border: '1px solid rgba(16, 185, 129, 0.4)',
                color: '#a7f3d0',
                fontSize: '0.88rem',
              }}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}

          <button type="submit" className="signin-button" disabled={loading}>
            {loading ? 'Updating…' : 'Reset Password'}
          </button>
        </form>

        <p className="login-divider">
          Remembered your password?{' '}
          <Link className="text-link" to="/login">
            Back to Sign In
          </Link>
        </p>
      </main>
    </div>
  )
}
