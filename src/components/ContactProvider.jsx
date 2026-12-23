import { useCallback, useState } from 'react'
import { api } from '../api.js'
import { useStore } from '../store/context.js'
import { isEmail } from '../utils.js'
import { ContactContext } from './contact.js'
import Modal from './Modal.jsx'

export default function ContactProvider({ children }) {
  const { notify } = useStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  const openContact = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: false }))
  }

  const submit = (e) => {
    e.preventDefault()
    const next = {
      name: !form.name.trim(),
      email: !isEmail(form.email),
      message: form.message.trim().length < 5,
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    setSending(true)
    api
      .sendMessage({ type: 'contact', name: form.name, email: form.email, message: form.message })
      .then(() => {
        setOpen(false)
        setForm({ name: '', email: '', message: '' })
        notify(`Thanks ${form.name.split(' ')[0]}, our studio will reply within a day.`, 'success')
      })
      .catch((error) => notify(error.message))
      .finally(() => setSending(false))
  }

  return (
    <ContactContext.Provider value={openContact}>
      {children}
      <Modal open={open} onClose={close} title="Get in touch">
        <form className="stack-form" onSubmit={submit} noValidate>
          <p className="muted">Questions about a piece, delivery or a showroom visit? Write to the studio.</p>
          <label>
            <span className="label">Your name</span>
            <div className={`field ${errors.name ? 'is-invalid' : ''}`}>
              <input value={form.name} onChange={update('name')} placeholder="Jane Doe" autoComplete="name" />
            </div>
          </label>
          <label>
            <span className="label">Email</span>
            <div className={`field ${errors.email ? 'is-invalid' : ''}`}>
              <input value={form.email} onChange={update('email')} placeholder="you@example.com" type="email" autoComplete="email" />
            </div>
          </label>
          <label>
            <span className="label">Message</span>
            <div className={`field field-area ${errors.message ? 'is-invalid' : ''}`}>
              <textarea rows={4} value={form.message} onChange={update('message')} placeholder="How can we help?" />
            </div>
          </label>
          <button className="btn btn-primary btn-block" disabled={sending}>
            {sending ? 'Sending…' : 'Send message'}
          </button>
        </form>
      </Modal>
    </ContactContext.Provider>
  )
}
