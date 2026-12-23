import { useState } from 'react'
import { DownloadIcon, MailIcon, ReplyIcon, TrashIcon } from '../components/Icons.jsx'
import { downloadCsv, today } from './csv.js'
import { formatDate, timeAgo } from './format.js'

// Inbox for "Get in touch" and showroom requests, plus the newsletter list.
export default function MessagesView({ messages, subscribers, query, actions }) {
  const [tab, setTab] = useState('inbox')
  const [openId, setOpenId] = useState(null)
  const [filter, setFilter] = useState('all')
  const q = query.trim().toLowerCase()

  const inbox = messages
    .filter((m) => filter === 'all' || (filter === 'unread' ? !m.read : m.type === filter))
    .filter((m) => !q || `${m.name} ${m.email} ${m.message}`.toLowerCase().includes(q))
  const subs = subscribers.filter((s) => !q || s.email.includes(q))
  const unread = messages.filter((m) => !m.read).length

  const toggle = (m) => {
    const next = openId === m.id ? null : m.id
    setOpenId(next)
    if (next && !m.read) actions.setMessageRead(m.id, true)
  }

  return (
    <div className="admin-card">
      <div className="card-head">
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'inbox'} className={tab === 'inbox' ? 'is-active' : ''} onClick={() => setTab('inbox')}>
            Inbox {unread > 0 && <span className="nav-count">{unread}</span>}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'subscribers'} className={tab === 'subscribers' ? 'is-active' : ''} onClick={() => setTab('subscribers')}>
            Subscribers <span className="pill-count">{subscribers.length}</span>
          </button>
        </div>
        {tab === 'inbox' ? (
          <div className="pill-row">
            {[
              ['all', 'All'],
              ['unread', 'Unread'],
              ['contact', 'Contact'],
              ['showroom', 'Showroom'],
            ].map(([v, label]) => (
              <button key={v} type="button" className={`pill pill-sm ${filter === v ? 'is-active' : ''}`} onClick={() => setFilter(v)}>
                {label}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-soft btn-sm"
            disabled={!subs.length}
            onClick={() =>
              downloadCsv(
                `avion-subscribers-${today()}.csv`,
                [
                  { label: 'Email', value: (s) => s.email },
                  { label: 'Source', value: (s) => s.source },
                  { label: 'Joined', value: (s) => s.createdAt?.slice(0, 10) },
                ],
                subs,
              )
            }
          >
            <DownloadIcon width={14} height={14} /> Export CSV
          </button>
        )}
      </div>

      {tab === 'inbox' ? (
        inbox.length ? (
          <ul className="inbox">
            {inbox.map((m) => {
              const open = openId === m.id
              return (
                <li key={m.id} className={`msg ${m.read ? '' : 'is-unread'} ${open ? 'is-open' : ''}`}>
                  <button type="button" className="msg-head" onClick={() => toggle(m)} aria-expanded={open}>
                    <span className="msg-dot" aria-label={m.read ? 'Read' : 'Unread'} />
                    <span className="msg-from">
                      <strong>{m.name || m.email}</strong>
                      <small className="muted">{m.name ? m.email : ''}</small>
                    </span>
                    <span className={`msg-type type-${m.type}`}>{m.type === 'showroom' ? 'Showroom' : 'Contact'}</span>
                    <span className="msg-preview muted">{m.message}</span>
                    <time className="muted" dateTime={m.createdAt} title={formatDate(m.createdAt, true)}>
                      {timeAgo(m.createdAt)}
                    </time>
                  </button>
                  <div className="msg-body">
                    <div className="msg-inner">
                      <p>{m.message}</p>
                      <div className="btn-row">
                        <a
                          className="btn btn-primary btn-sm"
                          href={`mailto:${m.email}?subject=${encodeURIComponent(m.type === 'showroom' ? 'Your Avion showroom viewing' : 'Re: your message to Avion')}`}
                        >
                          <ReplyIcon width={14} height={14} /> Reply by email
                        </a>
                        <button type="button" className="btn btn-light btn-sm" onClick={() => actions.setMessageRead(m.id, !m.read)}>
                          <MailIcon width={14} height={14} /> Mark as {m.read ? 'unread' : 'read'}
                        </button>
                        <button type="button" className="btn btn-light btn-sm danger-btn" onClick={() => actions.deleteMessage(m.id)}>
                          <TrashIcon width={14} height={14} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="table-empty muted">No messages here.</p>
        )
      ) : subs.length ? (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Signed up from</th>
                <th>Joined</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {subs.map((s, i) => (
                <tr key={s.email} style={{ '--i': Math.min(i, 12) }}>
                  <td>{s.email}</td>
                  <td className="cap">{s.source}</td>
                  <td className="nowrap">{formatDate(s.createdAt)}</td>
                  <td className="num">
                    <button type="button" className="icon-btn danger" onClick={() => actions.deleteSubscriber(s.email)} aria-label={`Remove ${s.email}`}>
                      <TrashIcon width={16} height={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="table-empty muted">No subscribers yet.</p>
      )}
    </div>
  )
}
