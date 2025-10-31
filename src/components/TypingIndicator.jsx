import React from 'react'

const Dot = ({ delay }) => (
  <span
    className="mx-0.5 inline-block h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-pulseDot"
    style={{ animationDelay: delay }}
  />
)

const TypingIndicator = () => {
  return (
    <div className="flex items-center gap-2 glass px-3 py-2 rounded-xl w-max">
      <Dot delay="0ms" />
      <Dot delay="150ms" />
      <Dot delay="300ms" />
    </div>
  )
}

export default TypingIndicator


