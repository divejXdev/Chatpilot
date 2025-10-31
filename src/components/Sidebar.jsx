import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const IconButton = ({ label, children, onClick, active, collapsed, trailing }) => (
  <button
    onClick={onClick}
    className={`group relative flex items-center ${collapsed ? 'justify-center rounded-full p-2' : 'justify-start gap-3 w-full rounded-xl p-3'} transition-colors hover:bg-slate-200/60 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200`}
    title={label}
  >
    {children}
    {!collapsed && (
      <span className="text-sm font-medium">{label}</span>
    )}
    {!collapsed && trailing ? (
      <span className="ml-auto inline-flex items-center">{trailing}</span>
    ) : null}
  </button>
)

const Sidebar = ({ onSuggestionClick, onNewChat, onOpenChat, onDeleteChat, onOpenSettings, user, onLogin, onLogout }) => {
  const [dark, setDark] = useState(false)
  const [collapsed, setCollapsed] = useState(true)
  const [chats, setChats] = useState([])
  const [showSettings, setShowSettings] = useState(false)
  const [activeTab, setActiveTab] = useState('history')
  const [historyItems, setHistoryItems] = useState([])
  const [showAccount, setShowAccount] = useState(false)
  const [emailInput, setEmailInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('theme')
    if (saved !== 'light') setDark(true)
  }, [])

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [dark])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('chats') || '[]')
      if (Array.isArray(saved)) setChats(saved)
    } catch {}
  }, [])

  useEffect(() => {
    const refresh = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('chats') || '[]')
        if (Array.isArray(saved)) setChats(saved)
      } catch {}
    }
    window.addEventListener('chatsUpdated', refresh)
    return () => window.removeEventListener('chatsUpdated', refresh)
  }, [])

  useEffect(() => {
    const loadHistory = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('history') || '[]')
        if (Array.isArray(saved)) setHistoryItems(saved)
      } catch {}
    }
    loadHistory()
    window.addEventListener('historyUpdated', loadHistory)
    return () => window.removeEventListener('historyUpdated', loadHistory)
  }, [])

  return (
    <aside
      className={`hidden md:flex ${collapsed ? 'w-16' : 'md:w-20 lg:w-64'} border-r border-slate-200/80 dark:border-white/10 p-4 flex-col gap-4 relative transition-all duration-300 ease-in-out overflow-visible bg-slate-300 dark:bg-slate-900`}
    >
      <button
        aria-label="Toggle sidebar"
        title="Toggle sidebar"
        onClick={() => setCollapsed((v) => !v)}
        className="absolute top-3 right-3 rounded-md p-2 hover:bg-slate-200/60 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200"
      >
        <span className="block h-0.5 w-5 bg-current mb-1"></span>
        <span className="block h-0.5 w-5 bg-current mb-1"></span>
        <span className="block h-0.5 w-5 bg-current"></span>
      </button>

      {!collapsed && (
        <div className="flex items-center gap-3 px-2">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-gemini-500 to-gemini-700" />
          <span className="hidden lg:block font-semibold">Chatpilot</span>
        </div>
      )}

      <div className={`${collapsed ? '' : 'glass'} rounded-2xl p-2 flex flex-col gap-1 ${collapsed ? 'mt-8' : ''}`}>
        <IconButton label="New Chat" collapsed={collapsed} onClick={onNewChat}>
          <span className="i-ph-plus text-2xl">＋</span>
        </IconButton>
        <IconButton
          label="Settings"
          collapsed={collapsed}
          onClick={() => setShowSettings((v) => !v)}
          trailing={showSettings && !collapsed ? (
            <ion-icon name="chevron-forward-circle" style={{ fontSize: '18px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
          ) : null}
        >
          <ion-icon name="settings-outline" class="text-2xl" style={{ color: 'currentColor' }}></ion-icon>
        </IconButton>
      </div>

      {showSettings && (
        <div className={`absolute top-16 left-full ml-3 z-50 ${collapsed ? 'w-64' : 'w-80'} glass rounded-2xl p-3 shadow-soft`}>
          <div className="flex items-center gap-2 mb-2">
            <button
              className={`px-2.5 py-1 rounded-md text-xs ${activeTab === 'history' ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-200/60 dark:hover:bg-white/5'}`}
              onClick={() => setActiveTab('history')}
            >History</button>
            <button
              className={`px-2.5 py-1 rounded-md text-xs ${activeTab === 'help' ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-200/60 dark:hover:bg-white/5'}`}
              onClick={() => setActiveTab('help')}
            >Help & Support</button>
          </div>
          {activeTab === 'history' ? (
            <div className="space-y-2">
              <div className="flex justify-end">
                <button
                  onClick={() => { localStorage.setItem('history', JSON.stringify([])); setHistoryItems([]); window.dispatchEvent(new Event('historyUpdated')) }}
                  className="px-2 py-1 rounded-md text-xs bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600"
                >Clear all</button>
              </div>
              {historyItems.length === 0 ? (
                <div className="text-xs text-slate-500 dark:text-slate-400">No history yet</div>
              ) : (
                <ul className="max-h-56 overflow-y-auto space-y-1">
                  {historyItems.slice().reverse().map((h) => (
                    <li key={h.id} className="flex items-start">
                      <div className="flex-1 min-w-0 text-xs truncate" title={h.query}>{h.query}</div>
                      <button
                        onClick={() => {
                          const next = historyItems.filter((x) => x.id !== h.id)
                          setHistoryItems(next)
                          localStorage.setItem('history', JSON.stringify(next))
                          window.dispatchEvent(new Event('historyUpdated'))
                        }}
                        className="ml-2 h-6 w-6 rounded flex items-center justify-center hover:bg-slate-200/60 dark:hover:bg-white/5"
                        title="Remove"
                        aria-label="Remove"
                      >
                        <ion-icon name="trash-outline" style={{ fontSize: '14px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <div>
                <div className="font-medium">FAQ</div>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Start a new chat using New Chat.</li>
                  <li>Cancel a response with the Cancel button.</li>
                  <li>History is saved automatically.</li>
                </ul>
              </div>
              <div>
                <div className="font-medium">Contact</div>
                <div>Email: <a className="underline" href="mailto:support@example.com">support@example.com</a></div>
              </div>
            </div>
          )}
        </div>
      )}

      {!collapsed && (
        <div className="glass rounded-2xl p-3 flex flex-col gap-2">
          <div className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Chats</div>
          {chats.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-slate-400">No chats yet</div>
          ) : (
            <ul className="space-y-1">
              {chats.slice(0, 12).map((chat) => (
                <li key={chat.id}>
                  <div className="group flex items-center justify-between rounded-md hover:bg-slate-200/60 dark:hover:bg-white/5">
                    <button
                      onClick={() => onOpenChat && onOpenChat(chat.id)}
                      className="flex-1 text-left truncate px-2 py-1"
                      title={chat.title || 'Untitled chat'}
                    >
                      {chat.title || 'Untitled chat'}
                    </button>
                    <button
                      aria-label="Close chat"
                      title="Close chat"
                      onClick={(e) => { e.stopPropagation(); onDeleteChat && onDeleteChat(chat.id) }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 text-slate-500 hover:text-red-600"
                    >
                      <ion-icon name="close-circle" style={{ fontSize: '18px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-auto flex items-center justify-center">
        <motion.button
          aria-label="Toggle theme"
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          whileTap={{ scale: 0.95 }}
          onClick={() => setDark((v) => !v)}
          className="h-9 w-9 rounded-full flex items-center justify-center bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 shadow"
        >
          {dark ? (
            <ion-icon name="moon-sharp" style={{ fontSize: '20px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
          ) : (
            <ion-icon name="sunny-outline" style={{ fontSize: '20px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
          )}
        </motion.button>
      </div>
    </aside>
  )
}

export default Sidebar


