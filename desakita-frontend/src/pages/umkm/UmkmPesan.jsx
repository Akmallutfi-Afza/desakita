import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCheck,
  ChevronRight,
  MessagesSquare,
  Search,
  Send,
  ShoppingBag,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { dateLong, timeOnly } from '../../lib/format'

const quickReplies = [
  'Stok masih tersedia, Kak.',
  'Pesanan bisa diambil sore ini di kedai.',
  'Terima kasih sudah memesan.',
]

export default function UmkmPesan() {
  const { user } = useAuth()
  const { db, sendMessage, markChatRead } = useData()
  const businessId = user.businessId || 'b-kopi'
  const chats = useMemo(
    () =>
      db.chats
        .filter((item) => item.businessId === businessId)
        .sort((a, b) => {
          const lastA = a.messages[a.messages.length - 1]?.at || ''
          const lastB = b.messages[b.messages.length - 1]?.at || ''
          return new Date(lastB) - new Date(lastA)
        }),
    [businessId, db.chats],
  )
  const [selectedId, setSelectedId] = useState(chats[0]?.id || null)
  const [query, setQuery] = useState('')
  const [text, setText] = useState('')
  const [showThread, setShowThread] = useState(false)
  const messagesRef = useRef(null)

  const selected = chats.find((chat) => chat.id === selectedId) || chats[0]
  const filtered = chats.filter((chat) => {
    const term = query.trim().toLowerCase()
    return (
      !term ||
      [chat.name, chat.product, chat.messages[chat.messages.length - 1]?.text].some((value) =>
        String(value).toLowerCase().includes(term),
      )
    )
  })

  useEffect(() => {
    if (selectedId) markChatRead(selectedId)
  }, [selectedId, markChatRead])

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight
    }
  }, [selected?.messages.length, selectedId])

  const chooseChat = (id) => {
    setSelectedId(id)
    setShowThread(true)
  }

  const submit = (event) => {
    event.preventDefault()
    if (!text.trim() || !selected) return
    sendMessage(selected.id, text)
    setText('')
  }

  if (!chats.length) {
    return (
      <div className="panel empty-state">
        <span className="summary-icon summary-icon-teal">
          <MessagesSquare size={22} />
        </span>
        <h2>Belum ada pesan</h2>
        <p>Pesan dari pembeli akan muncul di sini setelah mereka menghubungi toko Anda.</p>
      </div>
    )
  }

  return (
    <div className="page-stack">
      <section className="page-intro page-intro-tight">
        <div>
          <span className="eyebrow">Komunikasi</span>
          <h2>Pesan Pembeli</h2>
          <p>
            Balas pertanyaan seputar produk dan pesanan. Pembeli menghubungi Anda
            melalui WhatsApp atau tombol hubungi di katalog.
          </p>
        </div>
        <Link to="/umkm/pesanan" className="btn btn-secondary">
          <ShoppingBag size={16} /> Lihat pesanan
        </Link>
      </section>

      <div className={`chat-shell ${showThread ? 'show-thread' : ''}`}>
        <aside className="chat-list">
          <div className="chat-list-head">
            <label className="search-input search-input-sm">
              <Search size={16} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari pembeli..."
              />
            </label>
          </div>
          <div className="chat-list-items">
            {filtered.map((chat) => {
              const last = chat.messages[chat.messages.length - 1]
              return (
                <button
                  type="button"
                  key={chat.id}
                  className={`chat-list-item ${selected?.id === chat.id ? 'active' : ''}`}
                  onClick={() => chooseChat(chat.id)}
                >
                  <span className="avatar avatar-md">{chat.initials}</span>
                  <div className="chat-list-copy">
                    <div>
                      <strong>{chat.name}</strong>
                      <small>{last ? timeOnly(last.at) : ''}</small>
                    </div>
                    <p>{last?.text}</p>
                    <span>{chat.product}</span>
                  </div>
                  {chat.unread > 0 && <em className="chat-unread">{chat.unread}</em>}
                </button>
              )
            })}
          </div>
        </aside>

        <section className="chat-thread">
          {selected && (
            <>
              <header className="chat-thread-head">
                <button
                  type="button"
                  className="chat-back"
                  onClick={() => setShowThread(false)}
                  aria-label="Kembali ke daftar percakapan"
                >
                  <ArrowLeft size={18} />
                </button>
                <span className="avatar avatar-md">{selected.initials}</span>
                <div>
                  <strong>{selected.name}</strong>
                  <small>
                    <span className={`online-dot ${selected.online ? 'online' : ''}`} />
                    {selected.online ? 'Sedang online' : 'Terakhir dilihat beberapa jam lalu'}
                  </small>
                </div>
                <Link to="/umkm/pesanan" className="chat-product-link">
                  <ShoppingBag size={14} /> {selected.product}
                  <ChevronRight size={14} />
                </Link>
              </header>

              <div className="chat-messages" ref={messagesRef}>
                <div className="chat-day">
                  {dateLong(selected.messages[0]?.at || new Date())}
                </div>
                {selected.messages.map((message) => (
                  <div
                    className={`chat-message ${message.from === 'seller' ? 'from-seller' : 'from-buyer'}`}
                    key={message.id}
                  >
                    <div className="chat-bubble">
                      <p>{message.text}</p>
                      <small>
                        {timeOnly(message.at)}
                        {message.from === 'seller' && <CheckCheck size={13} />}
                      </small>
                    </div>
                  </div>
                ))}
              </div>

              <div className="chat-quick">
                {quickReplies.map((reply) => (
                  <button
                    type="button"
                    key={reply}
                    onClick={() => setText(reply)}
                  >
                    {reply}
                  </button>
                ))}
              </div>

              <form className="chat-compose" onSubmit={submit}>
                <input
                  type="text"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Tulis balasan untuk pembeli..."
                  aria-label="Tulis pesan"
                />
                <button type="submit" className="btn btn-primary" disabled={!text.trim()}>
                  <Send size={16} /> Kirim
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
