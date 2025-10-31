import React from 'react'
import { motion } from 'framer-motion'

const bubbleBase = 'max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 shadow-soft'

const ChatMessage = ({ role, content }) => {
  const isUser = role === 'user'
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className={`w-full flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`${bubbleBase} ${isUser ? 'bg-gemini-600 text-white rounded-br-md' : 'glass rounded-bl-md'}`}
      >
        <p className="whitespace-pre-wrap leading-relaxed">
          {content}
        </p>
      </div>
    </motion.div>
  )
}

export default ChatMessage


