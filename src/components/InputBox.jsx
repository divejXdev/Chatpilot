import React, { useCallback, useRef, useState } from 'react'
import { motion } from 'framer-motion'

const InputBox = ({ onSend }) => {
  const [value, setValue] = useState('')
  const textRef = useRef(null)

  const send = useCallback(() => {
    if (!value.trim()) return
    onSend(value)
    setValue('')
    textRef.current?.focus()
  }, [onSend, value])

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="">
      <div className="glass rounded-2xl p-2">
        <div className="flex items-end gap-2">
          <textarea
            ref={textRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            placeholder="Ask anything..."
            className="w-full resize-none bg-transparent outline-none placeholder:text-slate-500 dark:placeholder:text-slate-400 px-3 py-2 max-h-40"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={send}
            disabled={!value.trim()}
            className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-gemini-800 hover:bg-gemini-700 text-white disabled:opacity-50"
            title="Send"
          >
            ➤
          </motion.button>
        </div>
      </div>
    </div>
  )
}

export default InputBox


