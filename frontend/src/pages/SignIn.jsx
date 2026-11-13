import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function SignIn() {
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [registering, setRegistering] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async event => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (registering) await signUp(form)
      else await signIn({ email: form.email, password: form.password })
      const returnTo = params.get('returnTo')
      const localReturnTo = returnTo?.startsWith('/')
        && !returnTo.startsWith('//')
        && !returnTo.includes('\\')
        ? returnTo
        : '/bookings'
      navigate(localReturnTo, { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not sign you in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="account-page">
      <section className="account-card">
        <div className="eyebrow">Thomas Cook account</div>
        <h1>{registering ? 'Create your account.' : 'Welcome back.'}</h1>
        <p>Sign in to manage your stays and complete bookings.</p>
        <form onSubmit={submit}>
          {error && <div className="form-error" role="alert">{error}</div>}
          {registering && (
            <label>Full name
              <input
                autoComplete="name"
                required
                maxLength={120}
                value={form.name}
                onChange={event => setForm({ ...form, name: event.target.value })}
              />
            </label>
          )}
          <label>Email address
            <input
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={form.email}
              onChange={event => setForm({ ...form, email: event.target.value })}
            />
          </label>
          <label>Password
            <input
              type="password"
              autoComplete={registering ? 'new-password' : 'current-password'}
              minLength={registering ? 12 : undefined}
              maxLength={72}
              required
              value={form.password}
              onChange={event => setForm({ ...form, password: event.target.value })}
            />
            {registering && <small>Use at least 12 characters.</small>}
          </label>
          <button className="button primary" disabled={busy}>
            {busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <button
          className="account-switch"
          type="button"
          onClick={() => { setRegistering(!registering); setError('') }}
        >
          {registering ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </button>
        <Link className="account-back" to="/">Back to discovering stays</Link>
      </section>
    </main>
  )
}
