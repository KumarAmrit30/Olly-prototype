export const mockReview = {
  platform: 'Google',
  rating: 2,
  author: 'Sarah M.',
  date: '3 days ago',
  text: 'Waited 45 minutes for a table despite having a reservation. When we were finally seated, our appetizers arrived cold and the main course was overcooked. The server seemed overwhelmed and never checked back. Really disappointing for a place with such high ratings.',
}

export const initialAiDraft =
  'Thank you for sharing your experience, Sarah. We sincerely apologize for the long wait and the quality issues with your meal. This is not the standard we hold ourselves to. We would love the opportunity to make this right — please reach out to us directly so we can address your concerns personally.'

function toEmpathetic(text) {
  return text.replace(
    /^Thank you for sharing your experience, Sarah\.|^Sarah, we are truly sorry you had such a frustrating evening with us\./,
    'Sarah, we are truly sorry you had such a frustrating evening with us.',
  )
}

function toShorter() {
  return 'Thank you for your feedback, Sarah. We apologize for the wait and meal quality — this falls short of our standards. Please contact us directly so we can make it right.'
}

function mentionChef(text) {
  if (text.includes('Chef Marcus')) return text
  return text.replace(
    /We would love the opportunity to make this right|Our head chef, Marcus, has reviewed your feedback and would love the opportunity to make this right/,
    'Our head chef, Marcus, has reviewed your feedback and would love the opportunity to make this right',
  )
}

function offerDiscount(text) {
  if (text.includes('complimentary')) return text
  return `${text} We would like to offer you a complimentary appetizer on your next visit as a gesture of goodwill.`
}

function toProfessional(text) {
  return text
    .replace('We sincerely apologize', 'We extend our sincere apologies')
    .replace('make this right', 'resolve this matter to your satisfaction')
    .replace('Please reach out', 'We kindly ask that you contact')
}

function appendIfMissing(text, phrase) {
  return text.includes(phrase) ? text : `${text} ${phrase}`
}

const promptKeywordRules = [
  {
    keywords: ['shorter', 'brief', 'concise', 'trim'],
    apply: () => toShorter(),
  },
  {
    keywords: ['empathetic', 'warmer', 'kind', 'sympath', 'compassion'],
    apply: (text) => toEmpathetic(text),
  },
  {
    keywords: ['chef', 'kitchen', 'cook'],
    apply: (text) => mentionChef(text),
  },
  {
    keywords: ['discount', 'offer', 'comp', 'free meal', 'coupon', 'voucher'],
    apply: (text) => offerDiscount(text),
  },
  {
    keywords: ['professional', 'formal', 'business'],
    apply: (text) => toProfessional(text),
  },
  {
    keywords: ['phone', 'call', 'reach us', 'contact number'],
    apply: (text) =>
      appendIfMissing(
        text,
        'Please call us at (555) 482-0193 and ask for our guest relations team.',
      ),
  },
  {
    keywords: ['manager', 'supervisor', 'owner'],
    apply: (text) =>
      appendIfMissing(
        text,
        'Our general manager will personally follow up with you within 24 hours.',
      ),
  },
  {
    keywords: ['reservation', 'wait', 'waiting', 'seated'],
    apply: (text) =>
      appendIfMissing(
        text,
        'We have retrained our front-of-house team and updated our reservation pacing to reduce wait times.',
      ),
  },
  {
    keywords: ['refund', 'money back', 'charge'],
    apply: (text) =>
      appendIfMissing(
        text,
        'We are happy to discuss a refund or account adjustment — please share your visit details with us.',
      ),
  },
  {
    keywords: ['server', 'staff', 'service', 'rude'],
    apply: (text) =>
      appendIfMissing(
        text,
        'We are addressing this with our service team to ensure every guest feels well cared for.',
      ),
  },
  {
    keywords: ['food', 'cold', 'overcook', 'quality', 'meal'],
    apply: (text) =>
      appendIfMissing(
        text,
        'Our kitchen leads are reviewing prep and plating standards to restore the quality you expected.',
      ),
  },
  {
    keywords: ['thank', 'gratitude', 'appreciate'],
    apply: (text) =>
      appendIfMissing(text, 'We truly appreciate you taking the time to share your thoughts with us.'),
  },
  {
    keywords: ['invite', 'return', 'come back', 'visit again'],
    apply: (text) =>
      appendIfMissing(
        text,
        'We hope you will give us another chance to provide the experience you deserve.',
      ),
  },
]

export const suggestionChips = [
  {
    id: 'empathetic',
    label: 'More empathetic',
    transform: toEmpathetic,
  },
  {
    id: 'shorter',
    label: 'Shorter',
    transform: () => toShorter(),
  },
  {
    id: 'chef',
    label: 'Mention chef',
    transform: mentionChef,
  },
  {
    id: 'discount',
    label: 'Offer discount',
    transform: offerDiscount,
  },
  {
    id: 'professional',
    label: 'Professional tone',
    transform: toProfessional,
  },
]

export function applyPromptTransform(text, prompt) {
  const lower = prompt.toLowerCase().trim()
  if (!lower) return text

  for (const rule of promptKeywordRules) {
    if (rule.keywords.some((keyword) => lower.includes(keyword))) {
      return rule.apply(text)
    }
  }

  const cleaned = prompt.replace(/[.!?]+$/, '').trim()
  return appendIfMissing(
    text,
    `Based on your note — "${cleaned}" — we have refined this response to better address your request.`,
  )
}

const paragraphRewrites = [
  (text) =>
    text.replace(
      /^Thank you for sharing your experience/,
      'We genuinely appreciate you taking the time to share your experience',
    ),
  (text) =>
    text.replace(/^We sincerely apologize/, 'Please accept our heartfelt apology as we'),
  (text) =>
    text.replace(/This is not the standard we hold ourselves to/, 'This falls well below the experience we strive to deliver'),
  (text) =>
    text.replace(/We would love the opportunity to make this right/, 'We are committed to making this right for you'),
  (text) =>
    text.replace(/please reach out to us directly/, 'we invite you to contact us directly'),
]

export function regenerateParagraph(text, paragraphIndex = 0) {
  const rewriter = paragraphRewrites[paragraphIndex % paragraphRewrites.length]
  const rewritten = rewriter(text)

  if (rewritten !== text) return rewritten

  if (text.endsWith('.')) {
    return text.slice(0, -1) + ', and we want to ensure your next visit exceeds expectations.'
  }

  return `${text} We want to ensure your next visit exceeds expectations.`
}
