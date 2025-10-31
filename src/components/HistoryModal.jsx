import React, { useMemo, useState } from 'react'

const HistoryModal = ({ open, onClose, items, onClearAll, onDeleteItem }) => {
  if (!open) return null

  const [activeTab, setActiveTab] = useState('history') // 'history' | 'help'

  const sorted = useMemo(() => {
    return [...(items || [])].sort((a, b) => (b.time || 0) - (a.time || 0))
  }, [items])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl mx-4 rounded-2xl glass p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <button
              className={`px-3 py-1.5 rounded-md text-sm ${activeTab === 'history' ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-200/60 dark:hover:bg-white/5'}`}
              onClick={() => setActiveTab('history')}
            >
              History
            </button>
            <button
              className={`px-3 py-1.5 rounded-md text-sm ${activeTab === 'help' ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-200/60 dark:hover:bg-white/5'}`}
              onClick={() => setActiveTab('help')}
            >
              Help & Support
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-slate-200/60 dark:hover:bg-white/5"
              title="Close"
              aria-label="Close"
              onClick={onClose}
            >
              <ion-icon name="close-sharp" style={{ fontSize: '20px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
            </button>
          </div>
        </div>
        {activeTab === 'history' ? (
          <>
            <div className="mb-3 flex justify-end">
              <button
                onClick={onClearAll}
                className="px-3 py-1.5 rounded-md text-sm bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                Clear all
              </button>
            </div>
            {sorted.length === 0 ? (
              <div className="text-sm text-slate-500 dark:text-slate-400">No history yet</div>
            ) : (
              <ul className="divide-y divide-slate-200/60 dark:divide-white/10 max-h-[60vh] overflow-y-auto">
                {sorted.map((h) => (
                  <li key={h.id} className="py-2 flex items-start">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-900 dark:text-slate-100 truncate" title={h.query}>{h.query}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {new Date(h.time).toLocaleString()} {h.chatTitle ? `· ${h.chatTitle}` : ''}
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteItem && onDeleteItem(h.id)}
                      className="ml-3 h-8 w-8 rounded-md flex items-center justify-center hover:bg-slate-200/60 dark:hover:bg-white/5"
                      title="Remove"
                      aria-label="Remove"
                    >
                      <ion-icon name="trash-outline" style={{ fontSize: '18px', color: 'currentColor', display: 'inline-block' }}></ion-icon>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <div className="max-h-[70vh] overflow-y-auto">
            <div className="mb-3">
              <h3 className="text-base font-semibold mb-1">Help & Support</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">Find quick help and ways to reach out.</p>
            </div>
            <ul className="space-y-3">
              <li className="glass rounded-lg p-3">
                <div className="font-medium mb-1">FAQ</div>
                <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1">
                  <li>How to start a new chat: use the New Chat button in the sidebar.</li>
                  <li>Cancel a response anytime with the Cancel button.</li>
                  <li>Manage your history in Settings → History tab.</li>
                </ul>
              </li>
              <li className="glass rounded-lg p-3">
                <div className="font-medium mb-1">Contact</div>
                <div className="text-sm text-slate-600 dark:text-slate-300">
                  Email us at <a className="underline" href="mailto:support@example.com">support@example.com</a>
                </div>
              </li>
              <li className="glass rounded-lg p-3">
                <div className="font-medium mb-1">Report an issue</div>
                <div className="text-sm text-slate-600 dark:text-slate-300">
                  Open a ticket at <a className="underline" href="#">Issue Tracker</a>
                </div>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default HistoryModal


