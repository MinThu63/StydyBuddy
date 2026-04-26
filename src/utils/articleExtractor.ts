/**
 * Article extraction and key-point summarization.
 * Uses free CORS proxies to fetch article HTML, then parses
 * the content client-side and extracts key sentences.
 */

const CORS_PROXIES = [
  'https://api.allorigins.win/raw?url=',
  'https://corsproxy.io/?',
]

export async function fetchArticleText(url: string): Promise<string> {
  let lastError: Error | null = null

  for (const proxy of CORS_PROXIES) {
    try {
      const res = await fetch(proxy + encodeURIComponent(url), {
        signal: AbortSignal.timeout(15000),
      })
      if (!res.ok) continue
      const html = await res.text()
      return extractTextFromHtml(html)
    } catch (e) {
      lastError = e as Error
    }
  }

  throw lastError || new Error('Failed to fetch article')
}

function extractTextFromHtml(html: string): string {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  // Remove noise elements
  const removeSelectors = [
    'script', 'style', 'nav', 'header', 'footer', 'aside',
    'iframe', 'noscript', 'svg', 'form', 'button',
    '[role="navigation"]', '[role="banner"]', '[role="complementary"]',
    '.sidebar', '.nav', '.menu', '.footer', '.header', '.ad',
    '.advertisement', '.social', '.share', '.comment', '.comments',
  ]
  removeSelectors.forEach(sel => {
    doc.querySelectorAll(sel).forEach(el => el.remove())
  })

  // Try to find the main article content
  const articleEl =
    doc.querySelector('article') ||
    doc.querySelector('[role="main"]') ||
    doc.querySelector('main') ||
    doc.querySelector('.post-content') ||
    doc.querySelector('.article-content') ||
    doc.querySelector('.entry-content') ||
    doc.querySelector('.content') ||
    doc.body

  if (!articleEl) return ''

  // Get all paragraph text
  const paragraphs = articleEl.querySelectorAll('p')
  if (paragraphs.length > 0) {
    return Array.from(paragraphs)
      .map(p => p.textContent?.trim() || '')
      .filter(t => t.length > 30) // skip tiny fragments
      .join('\n\n')
  }

  // Fallback: just get text content
  return articleEl.textContent?.trim() || ''
}

/**
 * Extract key points from article text using heuristic NLP.
 * No API needed — runs entirely client-side.
 */
export function extractKeyPoints(text: string, maxPoints: number = 8): string[] {
  if (!text.trim()) return []

  // Split into sentences
  const sentences = text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 40 && s.length < 500)

  if (sentences.length === 0) return []

  // Score each sentence
  const scored = sentences.map(sentence => {
    let score = 0

    // Longer sentences (but not too long) tend to carry more info
    if (sentence.length > 80 && sentence.length < 300) score += 2

    // Sentences with key indicator words
    const importantPatterns = [
      /\b(important|significant|key|crucial|essential|critical|notable)\b/i,
      /\b(research|study|found|shows?|suggests?|indicates?|reveals?)\b/i,
      /\b(however|although|despite|nevertheless|furthermore|moreover)\b/i,
      /\b(first|second|third|finally|conclusion|summary|result)\b/i,
      /\b(because|therefore|consequently|thus|hence)\b/i,
      /\b(percent|%|\d+\s*(million|billion|thousand))\b/i,
      /\b(according to|experts?|scientists?|researchers?)\b/i,
      /\b(must|should|need to|have to|require)\b/i,
    ]
    importantPatterns.forEach(p => {
      if (p.test(sentence)) score += 2
    })

    // Contains numbers (often factual)
    if (/\d/.test(sentence)) score += 1

    // Contains quotes (often important)
    if (/[""]/.test(sentence)) score += 1

    // Penalize questions
    if (sentence.endsWith('?')) score -= 2

    // Penalize very common filler
    if (/\b(click here|subscribe|sign up|cookie|privacy policy)\b/i.test(sentence)) score -= 10

    // Position bonus: first and last sentences of the text are often key
    const idx = sentences.indexOf(sentence)
    if (idx < 3) score += 3
    if (idx >= sentences.length - 3) score += 2

    return { sentence, score }
  })

  // Sort by score, take top N, then re-sort by original position
  const topSentences = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxPoints)
    .sort((a, b) => sentences.indexOf(a.sentence) - sentences.indexOf(b.sentence))

  return topSentences.map(s => s.sentence)
}

/**
 * Generate a quick summary paragraph from key points
 */
export function generateSummary(keyPoints: string[]): string {
  if (keyPoints.length === 0) return 'Could not extract a summary from this article.'
  return keyPoints.join(' ')
}
