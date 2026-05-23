import { motion } from 'framer-motion'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.2 },
  },
}

const chipVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
}

export default function SuggestionChips({ chips, activeChipId, onSelect, disabled }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
    >
      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-500">
        Smart suggestions
      </p>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible"
      >
        {chips.map((chip) => {
          const isActive = activeChipId === chip.id
          return (
            <motion.button
              key={chip.id}
              type="button"
              variants={chipVariants}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(chip)}
              disabled={disabled}
              className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full border px-3.5 py-2 text-sm transition-all disabled:opacity-50 ${
                isActive
                  ? 'border-violet-500/40 bg-violet-500/15 text-violet-200 shadow-[0_0_20px_rgba(139,92,246,0.15)]'
                  : 'border-white/10 bg-white/[0.04] text-zinc-400 hover:border-violet-500/30 hover:bg-white/[0.08] hover:text-zinc-200'
              }`}
            >
              {chip.label}
            </motion.button>
          )
        })}
      </motion.div>
    </motion.div>
  )
}
