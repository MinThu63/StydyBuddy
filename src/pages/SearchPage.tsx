import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'

interface Props {
  videoNotes: string
  pdfNotes: string
  articleNotes: string
  reflection: string
}

interface SearchResult {
  source: string
  emoji: string
  snippet: string
  matchIndex: number
}

function highlightMatch(text: string, query: string): string {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return text
}

function getSnippet(text: string, query: string, contextChars: number = 120): string {
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return ''
  const start = Math.max(0, idx - contextChars)
  const end = Math.min(text.length, idx + query.length + contextChars)
  let snippet = text.slice(start, end).replace(/\n+/g, ' ')
  if (start > 0) snippet = '...' + snippet
  if (end < text.length) snippet = snippet + '...'
  return snippet
}

export default function SearchPage({ videoNotes, pdfNotes, articleNotes, reflection }: Props) {
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    if (query.length < 2) return []
    const q = query.toLowerCase()
    const sources: { text: string; source: string; emoji: string }[] = [
      { text: videoNotes, source: 'Video Notes', emoji: '🎥' },
      { text: pdfNotes, source: 'PDF Notes', emoji: '📄' },
      { text: articleNotes, source: 'Article Notes', emoji: '📰' },
      { text: reflection, source: 'Reflection', emoji: '✏️' },
    ]

    const found: SearchResult[] = []
    for (const src of sources) {
      if (!src.text) continue
      // Find all occurrences
      let searchFrom = 0
      while (searchFrom < src.text.length) {
        const idx = src.text.toLowerCase().indexOf(q, searchFrom)
        if (idx === -1) break
        found.push({
          source: src.source,
          emoji: src.emoji,
          snippet: getSnippet(src.text, query),
          matchIndex: idx,
        })
        searchFrom = idx + q.length
        // Limit to 3 matches per source
        if (found.filter(f => f.source === src.source).length >= 3) break
      }
    }
    return found
  }, [query, videoNotes, pdfNotes, articleNotes, reflection])

  const totalNoteLength = videoNotes.length + pdfNotes.length + articleNotes.length + reflection.length

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold">🔍 Search Notes</h2>

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search across all your notes..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700
            bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          autoFocus
          aria-label="Search notes"
        />
      </div>

      {query.length < 2 ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500">
          <Search size={48} className="mx-auto mb-3 opacity-30" />
          <p>Type at least 2 characters to search</p>
          <p className="text-xs mt-1">{totalNoteLength > 0 ? `Searching across ${totalNoteLength.toLocaleString()} characters of notes` : 'No notes to search yet'}</p>
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500">
          <p>No matches found for "{query}"</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-gray-500">{results.length} match{results.length !== 1 ? 'es' : ''} found</p>
          {results.map((r, i) => {
            const q = query.toLowerCase()
            const snippetLower = r.snippet.toLowerCase()
            const matchIdx = snippetLower.indexOf(q)

            return (
              <div key={i} className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                  {r.emoji} {r.source}
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  {matchIdx >= 0 ? (
                    <>
                      {r.snippet.slice(0, matchIdx)}
                      <mark className="bg-yellow-200 dark:bg-yellow-800 dark:text-yellow-100 rounded px-0.5">
                        {r.snippet.slice(matchIdx, matchIdx + query.length)}
                      </mark>
                      {r.snippet.slice(matchIdx + query.length)}
                    </>
                  ) : (
                    r.snippet
                  )}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
