import { useState } from 'react'
import { api } from '../api.js'
import { useStore } from '../store/context.js'
import { isEmail } from '../utils.js'
import { CheckIcon, MailIcon } from './Icons.jsx'
import Reveal from './Reveal.jsx'

export default function Newsletter({
  eyebrow,
  title = 'Join the club and get the benefits',
  text = 'Sign up for our studio journal to receive early access to seasonal ceramic firings, private showroom previews, and new arrivals.',
  button = 'Join the studio list',
  placeholder = 'your@email.com',
  success = 'You are on the list — welcome to the studio.',
  source = 'newsletter',
}) {
  const { notify } = useStore()
  const [email, setEmail] = useState('')
  const [state, setState] = useState('idle') // idle | invalid | sending | done

  const submit = (e) => {
    e.preventDefault()
    if (!isEmail(email)) {
      setState('invalid')
      return
    }
    setState('sending')
    api
      .subscribe(email, source)
      .then((result) => {
        setState('done')
        setEmail('')
        notify(result.already ? 'You are already on the list — thank you!' : success, 'success')
      })
      .catch((error) => {
        setState('idle')
        notify(error.message)
      })
  }

  return (
    <section className="container section-tight">
      <Reveal className="card newsletter" variant="zoom-in">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        <p className="lead">{text}</p>
        {state === 'done' ? (
          <div className="newsletter-done">
            <span>
              <CheckIcon />
            </span>
            {success}
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="newsletter-form">
            <div className={`field ${state === 'invalid' ? 'is-invalid' : ''}`}>
              <MailIcon />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (state === 'invalid') setState('idle')
                }}
                placeholder={placeholder}
                aria-label="Email address"
                autoComplete="email"
              />
            </div>
            <button className="btn btn-primary" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending…' : button}
            </button>
          </form>
        )}
        {state === 'invalid' && <p className="form-error">Please enter a valid email address.</p>}
      </Reveal>
    </section>
  )
}
