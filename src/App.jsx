import React, { useEffect, useMemo, useRef, useState } from 'react'
import Sidebar from './components/Sidebar'
import HistoryModal from './components/HistoryModal'
import ChatMessage from './components/ChatMessage'
import InputBox from './components/InputBox'
import SuggestionCard from './components/SuggestionCard'
import TypingIndicator from './components/TypingIndicator'
import { fetchGeminiResponse } from './lib/ai'
import { AnimatePresence, motion } from 'framer-motion'

const SUGGESTIONS = [
  'Explain quantum computing like I\'m five',
  'Generate a poem about stars and oceans',
  'Outline a 7-day workout plan for beginners',
  'What are the top 3 JavaScript patterns?'
]

export default function App() {
  const [chats, setChats] = useState([]) // [{id, title}]
  const [activeChatId, setActiveChatId] = useState(null)
  const [messagesByChat, setMessagesByChat] = useState({}) // { [chatId]: Message[] }
  const messages = useMemo(() => messagesByChat[activeChatId] || [], [messagesByChat, activeChatId])
  const [isThinking, setIsThinking] = useState(false)
  const scrollRef = useRef(null)
  const [isAutoScroll, setIsAutoScroll] = useState(true)
  const cancelTypingRef = useRef(null)
  const cancelFetchRef = useRef(null)
  const isCancelledRef = useRef(false)
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const [user, setUser] = useState(null) // { email }
  const [showAccountMenu, setShowAccountMenu] = useState(false)
  const [freeCount, setFreeCount] = useState(0)
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const [showLoginDropdown, setShowLoginDropdown] = useState(false)

  const scrollToBottom = () => {
    const el = scrollRef.current
    if (!el) return
    // Use rAF for smoother scrolling during rapid updates
    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight
    })
  }

  const handleNewChat = () => {
    isCancelledRef.current = true
    if (cancelTypingRef.current) cancelTypingRef.current()
    if (cancelFetchRef.current) cancelFetchRef.current()
    const chatId = crypto.randomUUID()
    setActiveChatId(chatId)
    setMessagesByChat((prev) => ({ ...prev, [chatId]: [] }))
    const nextChats = [{ id: chatId, title: '' }, ...chats]
    setChats(nextChats)
    localStorage.setItem('chats', JSON.stringify(nextChats))
    window.dispatchEvent(new Event('chatsUpdated'))
    setIsThinking(false)
    setIsAutoScroll(true)
    requestAnimationFrame(() => scrollToBottom())
  }

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    setIsAutoScroll(distanceFromBottom < 40)
  }

  const handleSend = async (text) => {
    if (!text.trim()) return
    if (!user || !user.email) {
      if (freeCount >= 5) {
        setShowLoginPrompt(true)
        return
      }
      const nextCount = freeCount + 1
      setFreeCount(nextCount)
      localStorage.setItem('freeSearchCount', String(nextCount))
    }
    isCancelledRef.current = false
    // Ensure active chat exists
    let chatId = activeChatId
    if (!chatId) {
      chatId = crypto.randomUUID()
      setActiveChatId(chatId)
      setMessagesByChat((prev) => ({ ...prev, [chatId]: [] }))
      const nextChatsInit = [{ id: chatId, title: '' }, ...chats]
      setChats(nextChatsInit)
      localStorage.setItem('chats', JSON.stringify(nextChatsInit))
      window.dispatchEvent(new Event('chatsUpdated'))
    }

    const prevMsgs = messagesByChat[chatId] || []
    if (prevMsgs.length === 0) {
      const firstLine = text.trim().split('\n')[0]
      const nextChats = (chats.length ? chats : [{ id: chatId, title: '' }]).map((c) => (
        c.id === chatId ? { ...c, title: firstLine } : c
      ))
      setChats(nextChats)
      localStorage.setItem('chats', JSON.stringify(nextChats))
      window.dispatchEvent(new Event('chatsUpdated'))
    }

    const userMsg = { id: crypto.randomUUID(), role: 'user', content: text.trim() }
    setMessagesByChat((prev) => ({
      ...prev,
      [chatId]: [ ...(prev[chatId] || []), userMsg ]
    }))
    // Save to history
    try {
      const chatTitle = (chats.find((c) => c.id === chatId) || {}).title || ''
      const item = { id: crypto.randomUUID(), query: text.trim(), time: Date.now(), chatId, chatTitle }
      const next = [item, ...history].slice(0, 500)
      setHistory(next)
      localStorage.setItem('history', JSON.stringify(next))
      window.dispatchEvent(new Event('historyUpdated'))
    } catch {}

    setIsThinking(true)
    try {
      const CANCEL_TOKEN = Symbol('cancel')
      const fetchPromise = fetchGeminiResponse(text.trim())
      const raced = await new Promise((resolve) => {
        cancelFetchRef.current = () => resolve(CANCEL_TOKEN)
        fetchPromise.then(resolve).catch((e) => resolve(e))
      })
      cancelFetchRef.current = null
      if (raced === CANCEL_TOKEN || isCancelledRef.current) {
        return
      }
      const reply = raced instanceof Error ? `Chatpilot error: ${raced.message}` : raced
      if (isCancelledRef.current) {
        return
      }
      const aiId = crypto.randomUUID()
      // seed empty AI message
      setMessagesByChat((prev) => ({
        ...prev,
        [chatId]: [ ...(prev[chatId] || []), { id: aiId, role: 'ai', content: '' } ]
      }))

      // typing effect
      const typingSpeedMs = 15 // lower is faster
      let index = 0
      await new Promise((resolve) => {
        let cancelled = false
        const interval = setInterval(() => {
          if (isCancelledRef.current) {
            clearInterval(interval)
            resolve()
            return
          }
          index += 1
          const next = reply.slice(0, index)
          setMessagesByChat((prev) => ({
            ...prev,
            [chatId]: (prev[chatId] || []).map((m) => (m.id === aiId ? { ...m, content: next } : m))
          }))
          if (isAutoScroll) scrollToBottom()
          if (index >= reply.length) {
            clearInterval(interval)
            resolve()
          }
        }, typingSpeedMs)
        cancelTypingRef.current = () => {
          if (cancelled) return
          cancelled = true
          clearInterval(interval)
          resolve()
        }
      })
    } catch (e) {
      const aiMsg = { id: crypto.randomUUID(), role: 'ai', content: `Chatpilot error: ${e.message}` }
      setMessagesByChat((prev) => ({
        ...prev,
        [activeChatId || Object.keys(prev)[0]]: [ ...(prev[activeChatId || Object.keys(prev)[0]] || []), aiMsg ]
      }))
    } finally {
      setIsThinking(false)
      cancelTypingRef.current = null
      isCancelledRef.current = false
    }
  }

  // Auto-scroll on message updates and while thinking
  useEffect(() => {
    if (isAutoScroll) scrollToBottom()
  }, [messages, isThinking, isAutoScroll])

  const isEmpty = useMemo(() => messages.length === 0, [messages])

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme !== 'light') {
      document.documentElement.classList.add('dark')
      if (!savedTheme) localStorage.setItem('theme', 'dark')
    }
    try {
      const savedChats = JSON.parse(localStorage.getItem('chats') || '[]')
      if (Array.isArray(savedChats)) setChats(savedChats)
    } catch {}
    try {
      const savedHistory = JSON.parse(localStorage.getItem('history') || '[]')
      if (Array.isArray(savedHistory)) setHistory(savedHistory)
    } catch {}
    try {
      const savedUser = JSON.parse(localStorage.getItem('user') || 'null')
      if (savedUser && savedUser.email) setUser(savedUser)
    } catch {}
    try {
      const savedFree = parseInt(localStorage.getItem('freeSearchCount') || '0', 10)
      if (!Number.isNaN(savedFree)) setFreeCount(savedFree)
    } catch {}
  }, [])

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar
        onSuggestionClick={handleSend}
        onNewChat={handleNewChat}
        onOpenChat={(id) => { if (cancelTypingRef.current) cancelTypingRef.current(); setActiveChatId(id); setIsAutoScroll(true); requestAnimationFrame(() => scrollToBottom()) }}
        onDeleteChat={(chatId) => {
          if (cancelTypingRef.current) cancelTypingRef.current()
          if (cancelFetchRef.current) cancelFetchRef.current()
          setChats((prev) => {
            const next = prev.filter((c) => c.id !== chatId)
            localStorage.setItem('chats', JSON.stringify(next))
            window.dispatchEvent(new Event('chatsUpdated'))
            return next
          })
          setMessagesByChat((prev) => {
            const { [chatId]: _removed, ...rest } = prev
            return rest
          })
          if (activeChatId === chatId) {
            setActiveChatId(null)
            setIsThinking(false)
            setIsAutoScroll(true)
            requestAnimationFrame(() => scrollToBottom())
          }
        }}
        onOpenSettings={() => setShowHistory(true)}
        user={user}
        onLogin={(email) => { const u = { email }; setUser(u); localStorage.setItem('user', JSON.stringify(u)) }}
        onLogout={() => { setUser(null); localStorage.removeItem('user') }}
      />

      <main className="flex-1 relative">
        {/* Top-right account button */}
        <div className="absolute top-3 right-4 z-40">
          {user && user.email ? (
            <div className="relative">
              <button
                onClick={() => setShowAccountMenu((v) => !v)}
                title={user.email}
                className="h-9 w-9 rounded-full bg-gemini-600 text-white flex items-center justify-center shadow hover:opacity-90"
                aria-label="Account menu"
              >
                {user.email.slice(0, 1).toUpperCase()}
              </button>
              {showAccountMenu && (
                <div className="absolute right-0 mt-2 w-64 glass rounded-xl p-3 shadow-soft">
                  <div className="text-sm mb-2">
                    <div className="text-slate-500 dark:text-slate-400">Signed in as</div>
                    <div className="font-medium break-all">{user.email}</div>
                  </div>
                  <button
                    onClick={() => { setUser(null); localStorage.removeItem('user'); setShowAccountMenu(false) }}
                    className="w-full px-3 py-1.5 rounded-md bg-red-600 text-white text-sm hover:opacity-90"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowLoginDropdown((v) => !v)}
                className="h-9 w-9 rounded-full bg-gemini-600 text-white flex items-center justify-center shadow hover:opacity-90"
                aria-label="Login"
                title="Login"
              >
                <ion-icon name="log-in-outline" style={{ fontSize: '18px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
              </button>
              {showLoginDropdown && (
                <div className="absolute right-0 mt-2 w-[360px] max-w-[90vw] glass rounded-xl p-3 shadow-soft">
                  <AccountLogin onLogin={(email) => {
                    const u = { email }
                    setUser(u)
                    localStorage.setItem('user', JSON.stringify(u))
                    try {
                      const saved = JSON.parse(localStorage.getItem('knownUsers') || '[]')
                      const next = [email, ...saved.filter((e) => e !== email)].slice(0, 20)
                      localStorage.setItem('knownUsers', JSON.stringify(next))
                    } catch {}
                    setShowLoginDropdown(false)
                  }} />
                </div>
              )}
            </div>
          )}
        </div>
        <div ref={scrollRef} onScroll={handleScroll} className="absolute inset-0 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-6 pb-44 sm:pb-36">
            {isEmpty ? (
              <div className="pt-10">
                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-4xl sm:text-5xl font-semibold tracking-tight mb-6"
                >
                  Hello, I’m <span className="bg-gradient-to-r from-gemini-600 to-gemini-400 bg-clip-text text-transparent">Chatpilot</span>
                </motion.h1>
                <p className="text-slate-600 dark:text-slate-300 mb-8 max-w-2xl">
                  Ask me anything. Here are some ideas to get started:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SUGGESTIONS.map((s) => (
                    <SuggestionCard key={s} text={s} onClick={() => handleSend(s)} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence initial={false}>
                  {messages.map((m) => (
                    <ChatMessage key={m.id} role={m.role} content={m.content} />
                  ))}
                </AnimatePresence>
                {isThinking && (
                  <TypingIndicator />
                )}
              </div>
            )}
          </div>
        </div>

        {!isAutoScroll && (messages.length > 0) && (
          <button
            aria-label="Jump to latest"
            title="Jump to latest"
            onClick={() => { setIsAutoScroll(true); scrollToBottom() }}
            className="absolute right-6 bottom-24 z-10 h-9 w-9 rounded-full flex items-center justify-center bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow hover:opacity-90"
          >
            <ion-icon name="arrow-down-sharp" style={{ fontSize: '18px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
          </button>
        )}

        {isThinking && (
          <button
            aria-label="Cancel"
            title="Cancel"
            onClick={() => { isCancelledRef.current = true; if (cancelTypingRef.current) cancelTypingRef.current(); if (cancelFetchRef.current) cancelFetchRef.current(); setIsThinking(false); setActiveChatId(null); setIsAutoScroll(true); requestAnimationFrame(() => scrollToBottom()) }}
            className="absolute right-6 bottom-36 z-10 h-9 w-9 rounded-full flex items-center justify-center bg-red-600 text-white dark:bg-red-500 shadow hover:opacity-90"
          >
            <ion-icon name="close-sharp" style={{ fontSize: '18px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
          </button>
        )}

        <div className="absolute bottom-0 inset-x-0">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-4">
            <InputBox onSend={handleSend} />
            <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
              This chatbot is powered by Google Gemini
            </p>
          </div>
        </div>
      </main>
      {showLoginPrompt && (!user || !user.email) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowLoginPrompt(false)} />
          <div className="relative w-full max-w-sm mx-4 rounded-2xl glass p-4">
            <div className="mb-3">
              <div className="text-lg font-semibold mb-1">Login</div>
              <p className="text-sm text-slate-600 dark:text-slate-300">You’ve used your 5 free messages. Please sign in to keep chatting.</p>
            </div>
            <AccountLogin onLogin={(email) => {
              const u = { email }
              setUser(u)
              localStorage.setItem('user', JSON.stringify(u))
              try {
                const saved = JSON.parse(localStorage.getItem('knownUsers') || '[]')
                const next = [email, ...saved.filter((e) => e !== email)].slice(0, 20)
                localStorage.setItem('knownUsers', JSON.stringify(next))
              } catch {}
              setShowLoginPrompt(false)
            }} />
          </div>
        </div>
      )}
      <HistoryModal
        open={showHistory}
        onClose={() => setShowHistory(false)}
        items={history}
        onClearAll={() => { setHistory([]); localStorage.setItem('history', JSON.stringify([])) }}
        onDeleteItem={(id) => {
          const next = history.filter((h) => h.id !== id)
          setHistory(next)
          localStorage.setItem('history', JSON.stringify(next))
        }}
      />
    </div>
  )
}

function AccountLogin({ onLogin }) {
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  return (
    <div className="glass rounded-xl p-3 flex flex-col gap-3 shadow-soft" title="Login">
      <form
        onSubmit={(e) => { e.preventDefault(); if (!email.trim()) return; onLogin && onLogin(email.trim()); setEmail(''); setPassword('') }}
        className="flex flex-col gap-2"
      >
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your e-mail"
          className="w-full rounded-md bg-slate-200/70 dark:bg-slate-800/60 px-2 py-1 outline-none text-sm placeholder:text-slate-500 dark:placeholder:text-slate-400"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-md bg-slate-200/70 dark:bg-slate-800/60 px-2 py-1 outline-none text-sm placeholder:text-slate-500 dark:placeholder:text-slate-400"
        />
        <button type="submit" className="mt-1 h-9 w-full rounded-md bg-gemini-600 hover:bg-gemini-500 text-white flex items-center justify-center text-sm" aria-label="Login">
          <span className="inline-flex items-center gap-2"><ion-icon name="log-in-outline" style={{ fontSize: '16px', color: 'currentColor', display: 'inline-block' }}></ion-icon> Login</span>
        </button>
      </form>
      <GoogleSignInButton onCredential={(token) => {
        try {
          const payload = parseJwt(token)
          if (payload && payload.email) {
            const u = { email: payload.email }
            localStorage.setItem('user', JSON.stringify(u))
            const saved = JSON.parse(localStorage.getItem('knownUsers') || '[]')
            const next = [u.email, ...saved.filter((e) => e !== u.email)].slice(0, 20)
            localStorage.setItem('knownUsers', JSON.stringify(next))
            // Trigger a synthetic storage change consumers (caller will also set state)
            if (typeof window !== 'undefined') window.dispatchEvent(new Event('userUpdated'))
            onLogin && onLogin(u.email)
          }
        } catch {}
      }} />
    </div>
  )
}

function GoogleSignInButton({ onCredential }) {
  const ref = React.useRef(null)
  React.useEffect(() => {
    const clientId = (typeof window !== 'undefined' && window?.ENV_GOOGLE_CLIENT_ID) || import.meta?.env?.VITE_GOOGLE_CLIENT_ID || ''
    if (!window.google || !clientId || !ref.current) return
    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response && response.credential) onCredential && onCredential(response.credential)
        }
      })
      window.google.accounts.id.renderButton(ref.current, { theme: 'outline', size: 'medium', type: 'standard', shape: 'circle' })
    } catch {}
  }, [onCredential])
  return (
    <div ref={ref} title="Sign in with Google" />
  )
}

function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    }).join(''))
    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}


