import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { splitIntoParagraphs, updateParagraph } from '../../utils/paragraphs'
import ParagraphRewritePopover from './ParagraphRewritePopover'

function EditIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
    </svg>
  )
}

export default function InlineParagraphEditor({
  value,
  onChange,
  disabled,
  highlightedParagraphIndices = [],
}) {
  const [openIndex, setOpenIndex] = useState(null)
  const anchorRefs = useRef([])

  const paragraphs = splitIntoParagraphs(value)

  const handleApply = (index, newText) => {
    onChange(updateParagraph(value, index, newText))
    setOpenIndex(null)
  }

  return (
    <div className="space-y-3">
      {paragraphs.map((paragraph, index) => {
        const isOpen = openIndex === index
        const isHighlighted = highlightedParagraphIndices.includes(index)

        return (
          <motion.div
            key={`${index}-${paragraph.slice(0, 24)}`}
            layout
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.04 }}
            className="relative"
          >
            <div
              ref={(el) => {
                anchorRefs.current[index] = el
              }}
              className={`group/paragraph relative rounded-lg px-2 py-1.5 -mx-2 transition-colors ${
                isOpen
                  ? 'bg-violet-500/10 ring-1 ring-violet-500/25'
                  : 'hover:bg-white/[0.03]'
              } ${isHighlighted ? 'bg-violet-500/10 ring-1 ring-violet-400/30' : ''}`}
            >
              <p className="pr-9 text-sm leading-relaxed text-zinc-200">{paragraph}</p>

              <button
                type="button"
                onClick={() => !disabled && setOpenIndex(isOpen ? null : index)}
                disabled={disabled}
                aria-label={`Edit paragraph ${index + 1}`}
                aria-expanded={isOpen}
                className={`absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md border text-zinc-400 transition-all duration-150 hover:scale-105 active:scale-95 disabled:opacity-40 ${
                  isOpen
                    ? 'border-violet-500/30 bg-violet-500/15 text-violet-300 opacity-100'
                    : 'border-transparent opacity-0 group-hover/paragraph:border-white/10 group-hover/paragraph:bg-white/[0.06] group-hover/paragraph:text-violet-300 group-hover/paragraph:opacity-100'
                }`}
              >
                <EditIcon />
              </button>

              <AnimatePresence>
                {isOpen && (
                  <ParagraphRewritePopover
                    key={`${index}-${paragraph}`}
                    paragraphIndex={index}
                    initialText={paragraph}
                    getAnchorEl={() => anchorRefs.current[index]}
                    onApply={(text) => handleApply(index, text)}
                    onClose={() => setOpenIndex(null)}
                  />
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {isHighlighted && (
                <motion.div
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2.2, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0 rounded-lg bg-violet-500/20"
                />
              )}
            </AnimatePresence>
          </motion.div>
        )
      })}
    </div>
  )
}
