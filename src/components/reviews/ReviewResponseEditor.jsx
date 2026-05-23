import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  applyPromptTransform,
  initialAiDraft,
  mockReview,
  suggestionChips,
} from '../../data/mockReview'
import { getChangedParagraphIndices } from '../../utils/paragraphs'
import AILearningSuggestionCard from './AILearningSuggestionCard'
import AIPromptInput from './AIPromptInput'
import ResponseEditor from './ResponseEditor'
import ReviewCard from './ReviewCard'
import SuggestionChips from './SuggestionChips'

const HIGHLIGHT_DURATION_MS = 2500
const CHIP_LOADING_MS = 600
const PROMPT_LOADING_MS = 1500
const MIN_EDITS_FOR_LEARNING = 3

const OFFER_KEYWORDS = [
  'discount',
  'offer',
  'comp',
  'complimentary',
  'comeback',
  'goodwill',
  'free',
  'voucher',
  'coupon',
  'return visit',
  'next visit',
]

function isOfferRelatedText(text) {
  const lower = text.toLowerCase()
  return OFFER_KEYWORDS.some((keyword) => lower.includes(keyword))
}

export default function ReviewResponseEditor() {
  const [responseText, setResponseText] = useState(initialAiDraft)
  const [promptText, setPromptText] = useState('')
  const [activeChipId, setActiveChipId] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isPromptLoading, setIsPromptLoading] = useState(false)
  const [generatingLabel, setGeneratingLabel] = useState('Regenerating...')
  const [promptHistory, setPromptHistory] = useState([])
  const [copied, setCopied] = useState(false)
  const [highlightedParagraphIndices, setHighlightedParagraphIndices] = useState([])
  const [editCount, setEditCount] = useState(0)
  const [offerEditCount, setOfferEditCount] = useState(0)
  const [learningDismissed, setLearningDismissed] = useState(false)
  const [preferenceSaved, setPreferenceSaved] = useState(false)

  const highlightTimeoutRef = useRef(null)
  const responseRef = useRef(responseText)
  const learningCardTimeoutRef = useRef(null)

  useEffect(() => {
    responseRef.current = responseText
  }, [responseText])

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current)
      }
      if (learningCardTimeoutRef.current) {
        clearTimeout(learningCardTimeoutRef.current)
      }
    }
  }, [])

  const recordEdit = useCallback((offerRelated = false) => {
    setEditCount((count) => count + 1)
    if (offerRelated) {
      setOfferEditCount((count) => count + 1)
    }
  }, [])

  const shouldSuggestLearning =
    mockReview.rating <= 3 &&
    (offerEditCount >= 2 ||
      (editCount >= MIN_EDITS_FOR_LEARNING && offerEditCount >= 1))

  const showLearningCard =
    !learningDismissed && (shouldSuggestLearning || preferenceSaved)

  const clearHighlight = useCallback(() => {
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current)
      highlightTimeoutRef.current = null
    }
    setHighlightedParagraphIndices([])
  }, [])

  const applyHighlight = useCallback(
    (previousText, nextText) => {
      clearHighlight()
      setHighlightedParagraphIndices(getChangedParagraphIndices(previousText, nextText))
      highlightTimeoutRef.current = setTimeout(() => {
        setHighlightedParagraphIndices([])
        highlightTimeoutRef.current = null
      }, HIGHLIGHT_DURATION_MS)
    },
    [clearHighlight],
  )

  const handleResponseChange = useCallback(
    (text) => {
      clearHighlight()
      setResponseText(text)
    },
    [clearHighlight],
  )

  const handleParagraphEdit = useCallback(
    (text) => {
      const offerRelated = isOfferRelatedText(text)
      recordEdit(offerRelated)
      handleResponseChange(text)
    },
    [handleResponseChange, recordEdit],
  )

  const handleChipSelect = useCallback(
    (chip) => {
      setActiveChipId(chip.id)
      setGeneratingLabel('Regenerating...')
      setIsGenerating(true)
      clearHighlight()

      setTimeout(() => {
        const previousText = responseRef.current
        const nextText = chip.transform(previousText)
        const offerRelated = chip.id === 'discount' || isOfferRelatedText(nextText)

        setResponseText(nextText)
        applyHighlight(previousText, nextText)
        recordEdit(offerRelated)
        setIsGenerating(false)
      }, CHIP_LOADING_MS)
    },
    [applyHighlight, clearHighlight, recordEdit],
  )

  const handlePromptSubmit = useCallback(
    (prompt) => {
      const trimmed = prompt.trim()
      if (!trimmed) return

      setPromptText('')
      setActiveChipId(null)
      setGeneratingLabel('Applying your edit...')
      setIsGenerating(true)
      setIsPromptLoading(true)
      clearHighlight()

      setPromptHistory((prev) => [
        ...prev,
        { id: crypto.randomUUID(), text: trimmed },
      ])

      setTimeout(() => {
        const previousText = responseRef.current
        const nextText = applyPromptTransform(previousText, trimmed)
        const offerRelated =
          isOfferRelatedText(trimmed) || isOfferRelatedText(nextText)

        setResponseText(nextText)
        applyHighlight(previousText, nextText)
        recordEdit(offerRelated)
        setIsGenerating(false)
        setIsPromptLoading(false)
      }, PROMPT_LOADING_MS)
    },
    [applyHighlight, clearHighlight, recordEdit],
  )

  const handleRegenerate = useCallback(() => {
    setActiveChipId(null)
    setGeneratingLabel('Regenerating...')
    setIsGenerating(true)
    clearHighlight()

    setTimeout(() => {
      setResponseText(initialAiDraft)
      setIsGenerating(false)
    }, CHIP_LOADING_MS)
  }, [clearHighlight])

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(responseText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }, [responseText])

  const handleSavePreference = useCallback(() => {
    setPreferenceSaved(true)
    learningCardTimeoutRef.current = setTimeout(() => {
      setLearningDismissed(true)
    }, 2200)
  }, [])

  const handleDismissLearning = useCallback(() => {
    setLearningDismissed(true)
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <ReviewCard review={mockReview} />

      <ResponseEditor
        value={responseText}
        onChange={handleParagraphEdit}
        isGenerating={isGenerating}
        generatingLabel={generatingLabel}
        onRegenerate={handleRegenerate}
        onCopy={handleCopy}
        copied={copied}
        highlightedParagraphIndices={highlightedParagraphIndices}
      />

      <SuggestionChips
        chips={suggestionChips}
        activeChipId={activeChipId}
        onSelect={handleChipSelect}
        disabled={isGenerating}
      />

      <AnimatePresence>
        {showLearningCard && (
          <AILearningSuggestionCard
            key="learning-card"
            saved={preferenceSaved}
            onSave={handleSavePreference}
            onDismiss={handleDismissLearning}
          />
        )}
      </AnimatePresence>

      <AIPromptInput
        value={promptText}
        onChange={setPromptText}
        onSubmit={handlePromptSubmit}
        disabled={isGenerating}
        isLoading={isPromptLoading}
        history={promptHistory}
      />
    </div>
  )
}
