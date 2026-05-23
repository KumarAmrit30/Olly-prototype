function tokenize(text) {
  return text.match(/\S+|\s+/g) ?? []
}

function lcsMatchedIndices(a, b) {
  const m = a.length
  const n = b.length
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1] + 1
          : Math.max(dp[i - 1][j], dp[i][j - 1])
    }
  }

  const matched = new Set()
  let i = m
  let j = n

  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      matched.add(j - 1)
      i -= 1
      j -= 1
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i -= 1
    } else {
      j -= 1
    }
  }

  return matched
}

export function computeHighlightSegments(oldText, newText) {
  if (oldText === newText) {
    return [{ text: newText, changed: false }]
  }

  const oldTokens = tokenize(oldText)
  const newTokens = tokenize(newText)
  const matched = lcsMatchedIndices(oldTokens, newTokens)

  const segments = []

  for (let i = 0; i < newTokens.length; i++) {
    const changed = !matched.has(i)
    const last = segments[segments.length - 1]

    if (last && last.changed === changed) {
      last.text += newTokens[i]
    } else {
      segments.push({ text: newTokens[i], changed })
    }
  }

  return segments.length > 0 ? segments : [{ text: newText, changed: true }]
}
