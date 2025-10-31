import React from 'react'
import { motion } from 'framer-motion'

const SuggestionCard = ({ text, onClick }) => {
  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="text-left glass rounded-2xl p-4 hover:shadow-lg transition-shadow"
    >
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-gemini-400 to-gemini-600" />
        <div>
          <p className="font-medium">{text}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Tap to try this prompt</p>
        </div>
      </div>
    </motion.button>
  )
}

export default SuggestionCard


