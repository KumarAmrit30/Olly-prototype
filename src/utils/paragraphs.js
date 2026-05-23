export function splitIntoParagraphs(text) {
  const trimmed = text.trim()
  if (!trimmed) return ['']

  const byBlank = trimmed.split(/\n\n+/).map((p) => p.trim()).filter(Boolean)
  if (byBlank.length > 1) return byBlank

  const sentences = trimmed.match(/[^.!?]+[.!?]+(?:\s|$)?|[^.!?]+$/g)
  if (sentences && sentences.length > 1) {
    return sentences.map((s) => s.trim()).filter(Boolean)
  }

  return [trimmed]
}

export function joinParagraphs(paragraphs) {
  return paragraphs
    .map((p) => p.trim())
    .filter(Boolean)
    .join(' ')
}

export function updateParagraph(text, index, newParagraph) {
  const paragraphs = splitIntoParagraphs(text)
  paragraphs[index] = newParagraph
  return joinParagraphs(paragraphs)
}

export function getChangedParagraphIndices(oldText, newText) {
  const oldParagraphs = splitIntoParagraphs(oldText)
  const newParagraphs = splitIntoParagraphs(newText)
  const indices = new Set()
  const maxLen = Math.max(oldParagraphs.length, newParagraphs.length)

  for (let i = 0; i < maxLen; i++) {
    if (oldParagraphs[i] !== newParagraphs[i]) {
      indices.add(i)
    }
  }

  return [...indices]
}
