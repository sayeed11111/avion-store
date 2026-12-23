import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, LockIcon, EyeIcon, EyeOffIcon } from '../components/Icons.jsx'
import { MAX_ATTEMPTS, canVerify, checkPassword, readLock, registerFail, signIn } from './auth.js'

export default function AdminLogin({ onSuccess }) {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const [shake, setShake] = useState(0)
  const [lockedFor, setLockedFor] = useState(() => Math.max(0, Math.ceil((readLock().until - Date.now()) / 1000)))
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
    if (!password) {
      setError('Enter the studio password.')
      setShake((n) => n + 1)
      return
    }
    if (!canVerify()) {
      setError('Open the site over https (or localhost) to sign in.')
      return
    }
    setChecking(true)
    const ok = await checkPassword(password)
    // Small pause so guessing is slower and the button feedback is visible.
    await new Promise((r) => setTimeout(r, 450))
    setChecking(false)
    if (ok) {
      signIn(remember)
      onSuccess()
      return
    }
    const lock = registerFail()
    setPassword('')
    setShake((n) => n + 1)
    inputRef.current?.focus()
    if (lock.until) {
      setLockedFor(Math.ceil((lock.until - Date.now()) / 1000))
      setError('Too many attempts.')
    } else {
      const left = MAX_ATTEMPTS - lock.fails
      setError(`Wrong password. ${left} attempt${left === 1 ? '' : 's'} left.`)
    }
  }

  const locked = lockedFor > 0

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
        <p className="muted">The admin panel is for the Avion team. Enter the studio password to continue.</p>

        <form onSubmit={submit} noValidate className="stack-form">
          <label>
            <span className="label">Password</span>
            <div className={`field ${error && !locked ? 'is-invalid' : ''}`}>
              <LockIcon width={16} height={16} />
              <input
                ref={inputRef}
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError('')
                }}
                placeholder="••••••••"
                autoComplete="current-password"
                autoFocus
                disabled={locked}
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
