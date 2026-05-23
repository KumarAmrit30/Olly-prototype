import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

function SparkleIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
      />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M5 12h14M12 5l7 7-7 7"
      />
    </svg>
  )
}

function LoadingDots() {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1 w-1 rounded-full bg-violet-400"
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  )
}

export default function AIPromptInput({
  value,
  onChange,
  onSubmit,
  disabled,
  isLoading,
  history,
}) {
  const [focused, setFocused] = useState(false)
  const historyEndRef = useRef(null)

  useEffect(() => {
    if (history.length > 0) {
      historyEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [history.length])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (value.trim() && !disabled && !isLoading) {
        onSubmit(value)
      }
    }
  }

  const isActive = focused || isLoading

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
      className="flex flex-col gap-3"
    >
      <AnimatePresence>
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="overflow-hidden"
          >
            <div className="max-h-32 space-y-2 overflow-y-auto rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
              {history.map((entry) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-2 text-xs leading-relaxed"
                >
                  <SparkleIcon className="mt-0.5 h-3 w-3 shrink-0 text-violet-400/70" />
                  <p className="text-zinc-400">
                    <span className="font-medium text-violet-300/90">You asked:</span>{' '}
                    {entry.text}
                  </p>
                </motion.div>
              ))}
              <div ref={historyEndRef} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        {isActive && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-px rounded-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: isLoading ? [0.5, 0.9, 0.5] : 0.7 }}
            transition={
              isLoading
                ? { duration: 2, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.25 }
            }
            style={{
              background:
                'linear-gradient(135deg, rgba(139,92,246,0.55), rgba(168,85,247,0.25), rgba(59,130,246,0.35))',
              filter: 'blur(8px)',
            }}
          />
        )}

        <motion.div
          animate={
            isLoading
              ? {
                  boxShadow: [
                    '0 0 20px rgba(139,92,246,0.15), 0 0 40px rgba(139,92,246,0.05)',
                    '0 0 30px rgba(139,92,246,0.35), 0 0 60px rgba(139,92,246,0.12)',
                    '0 0 20px rgba(139,92,246,0.15), 0 0 40px rgba(139,92,246,0.05)',
                  ],
                }
              : focused
                ? {
                    boxShadow:
                      '0 0 24px rgba(139,92,246,0.2), 0 0 48px rgba(139,92,246,0.08), inset 0 1px 0 rgba(255,255,255,0.06)',
                  }
                : { boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)' }
          }
          transition={
            isLoading
              ? { duration: 2, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.25 }
          }
          className={`relative rounded-2xl border bg-zinc-900/90 p-2 backdrop-blur-xl transition-colors ${
            isLoading
              ? 'border-violet-400/40'
              : focused
                ? 'border-violet-500/35'
                : 'border-white/10'
          }`}
        >
          <div className="mb-2 flex items-center gap-2 px-2 pt-1">
            <SparkleIcon className="h-3.5 w-3.5 text-violet-400" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              AI Edit
            </span>
            <AnimatePresence>
              {isLoading && (
                <motion.span
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="ml-auto flex items-center gap-1.5 text-[11px] font-medium text-violet-300"
                >
                  Editing response
                  <LoadingDots />
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-end gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              disabled={disabled || isLoading}
              placeholder="e.g. mention our manager and offer a discount..."
              className="min-h-[44px] flex-1 bg-transparent px-2 py-2.5 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 disabled:opacity-50"
            />
            <motion.button
              type="button"
              whileHover={!isLoading ? { scale: 1.05 } : undefined}
              whileTap={!isLoading ? { scale: 0.95 } : undefined}
              onClick={() => value.trim() && !isLoading && onSubmit(value)}
              disabled={disabled || isLoading || !value.trim()}
              className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-white transition-opacity disabled:opacity-40 ${
                isLoading
                  ? 'bg-violet-500/30'
                  : 'bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/30'
              }`}
              aria-label={isLoading ? 'AI is editing' : 'Send prompt'}
            >
              {isLoading ? (
                <motion.div
                  className="h-4 w-4 rounded-full border-2 border-violet-300/30 border-t-violet-200"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                />
              ) : (
                <SendIcon />
              )}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
