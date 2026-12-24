import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, LockIcon, EyeIcon, EyeOffIcon, UserIcon } from '../components/Icons.jsx'
import { api } from '../api.js'
import { saveToken } from './session.js'

export default function AdminLogin({ onSuccess }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  // Which field the error points at: 'login', 'password' or 'both'.
  const [errorOn, setErrorOn] = useState('')
  const [checking, setChecking] = useState(false)
  const [shake, setShake] = useState(0)
  const [lockedFor, setLockedFor] = useState(0)
  const loginRef = useRef(null)
  const inputRef = useRef(null)

  // Count down while the form is locked.
  useEffect(() => {
    if (lockedFor <= 0) return
    const t = setTimeout(() => setLockedFor((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [lockedFor])

  const submit = async (e) => {
    e.preventDefault()
    if (lockedFor > 0 || checking) return
    const fail = (message, on, focus) => {
      setError(message)
      setErrorOn(on)
      setShake((n) => n + 1)
      focus?.current?.focus()
    }
    if (!login.trim()) return fail('Enter your login.', 'login', loginRef)
    if (!password) return fail('Enter your password.', 'password', inputRef)
    setChecking(true)
    try {
      // The login and password are checked on the server, which answers with a signed token.
      const session = await api.login(login, password, remember)
      saveToken(session, remember)
      onSuccess(session.token)
    } catch (err) {
      setPassword('')
      setShake((n) => n + 1)
      inputRef.current?.focus()
      if (err.status === 429) {
        setLockedFor(err.data.retryAfter ?? 300)
        setError('Too many attempts.')
        setErrorOn('')
      } else if (err.status === 401) {
        const left = err.data.attemptsLeft
        setError(left !== undefined ? `Wrong login or password. ${left} attempt${left === 1 ? '' : 's'} left.` : 'Wrong login or password.')
        setErrorOn('both')
      } else {
        setError(err.message)
        setErrorOn('')
      }
    } finally {
      setChecking(false)
    }
  }

  const locked = lockedFor > 0
  const invalid = (field) => Boolean(error) && !locked && (errorOn === field || errorOn === 'both')

  return (
    <div className="login-page">
      <div className="login-card" key={shake} data-shake={shake > 0 || undefined}>
        <div className="login-brand">
          <Link to="/" className="logo">
            Avion
          </Link>
          <span className="tag">Studio</span>
        </div>
        <span className="login-icon">
          <LockIcon width={22} height={22} />
        </span>
        <h1>Studio sign in</h1>
        <p className="muted">The admin panel is for the Avion team. Enter your login and password to continue.</p>

        <form onSubmit={submit} noValidate className="stack-form">
          <label>
            <span className="label">Login</span>
            <div className={`field ${invalid('login') ? 'is-invalid' : ''}`}>
              <UserIcon width={16} height={16} />
              <input
                ref={loginRef}
                type="text"
                name="username"
                value={login}
                onChange={(e) => {
                  setLogin(e.target.value)
                  setError('')
                }}
                placeholder="Your login"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                disabled={locked}
                aria-invalid={invalid('login') || undefined}
                aria-describedby="login-error"
              />
            </div>
          </label>

          <label>
            <span className="label">Password</span>
            <div className={`field ${invalid('password') ? 'is-invalid' : ''}`}>
              <LockIcon width={16} height={16} />
              <input
                ref={inputRef}
                type={show ? 'text' : 'password'}
                name="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError('')
                }}
                placeholder="••••••••"
                autoComplete="current-password"
                disabled={locked}
                aria-invalid={invalid('password') || undefined}
                aria-describedby="login-error"
              />
              <button type="button" className="eye-btn" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOffIcon width={16} height={16} /> : <EyeIcon width={16} height={16} />}
              </button>
            </div>
          </label>

          <label className="check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span className="box" />
            Keep me signed in on this device
          </label>

          <p id="login-error" className="form-error login-error" role="alert">
            {locked ? `Too many attempts. Try again in ${lockedFor}s.` : error}
          </p>

          <button className="btn btn-primary btn-block" disabled={checking || locked}>
            {checking ? <span className="spinner" aria-hidden /> : null}
            {checking ? 'Checking…' : 'Sign in'}
          </button>
        </form>

        <Link to="/" className="link-arrow login-back">
          Back to the store <ArrowRight width={14} height={14} />
        </Link>
      </div>
    </div>
  )
}
