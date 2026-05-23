import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { regenerateParagraph } from '../../data/mockReview'

function RegenerateIcon({ spinning }) {
  return (
    <motion.svg
      className="h-3.5 w-3.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
      animate={spinning ? { rotate: 360 } : { rotate: 0 }}
      transition={spinning ? { duration: 0.8, repeat: Infinity, ease: 'linear' } : undefined}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </motion.svg>
  )
}

function SparkleIcon() {
  return (
    <svg className="h-3.5 w-3.5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
      />
    </svg>
  )
}

export default function ParagraphRewritePopover({
  paragraphIndex,
  initialText,
  getAnchorEl,
  onApply,
  onClose,
}) {
  const [draft, setDraft] = useState(initialText)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const popoverRef = useRef(null)

  useEffect(() => {
    const handlePointerDown = (event) => {
      const anchor = getAnchorEl()
      if (
        popoverRef.current?.contains(event.target) ||
        anchor?.contains(event.target)
      ) {
        return
      }
      onClose()
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [getAnchorEl, onClose])

  const handleRegenerate = () => {
    setIsRegenerating(true)
    setTimeout(() => {
      setDraft((current) => regenerateParagraph(current, paragraphIndex))
      setIsRegenerating(false)
    }, 900)
  }

  const handleApply = () => {
    onApply(draft.trim())
    onClose()
  }

  return (
    <motion.div
      ref={popoverRef}
      initial={{ opacity: 0, y: 6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.98 }}
      transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
      className="absolute left-0 top-full z-50 mt-2 w-[min(100%,20rem)] sm:w-80"
    >
      <div className="overflow-hidden rounded-xl border border-violet-500/20 bg-zinc-900/95 shadow-2xl shadow-violet-500/10 backdrop-blur-xl">
        <div className="border-b border-white/[0.06] bg-gradient-to-r from-violet-500/10 to-transparent px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <SparkleIcon />
            <span className="text-xs font-medium text-zinc-200">AI Rewrite</span>
          </div>
        </div>

        <div className="p-3.5">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={isRegenerating}
            rows={4}
            className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm leading-relaxed text-zinc-200 outline-none transition-colors focus:border-violet-500/30 disabled:opacity-60"
          />

          <div className="mt-3 flex items-center gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRegenerate}
              disabled={isRegenerating}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-violet-500/30 hover:bg-white/[0.08] disabled:opacity-50"
            >
              <RegenerateIcon spinning={isRegenerating} />
              {isRegenerating ? 'Rewriting...' : 'Regenerate'}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleApply}
              disabled={isRegenerating || !draft.trim()}
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 px-3 py-2 text-xs font-medium text-white shadow-lg shadow-violet-500/20 disabled:opacity-50"
            >
              Apply
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
