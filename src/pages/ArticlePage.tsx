import { useState } from 'react'
import NoteEditor from '../components/NoteEditor'
import { fetchArticleText, extractKeyPoints } from '../utils/articleExtractor'
import { Sparkles, Loader2, Copy, Check } from 'lucide-react'

interface Props {
  notes: string
  onNotesChange: (val: string) => void
}

export default function ArticlePage({ notes, onNotesChange }: Props) {
  const [url, setUrl] = useState('')
  const [keyPoints, setKeyPoints] = useState<string[]>([])
  const [fullText, setFullText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleExtract = async () => {
    if (!url.trim()) return
    setLoading(true)
    setError('')
    setKeyPoints([])
    setFullText('')
    try {
      const text = await fetchArticleText(url)
      if (!text || text.length < 100) {
        setError('Could not extract enough text from this article. The site may block scraping.')
        return
      }
      setFullText(text)
      const points = extractKeyPoints(text)
      if (points.length === 0) {
        setError('Extracted text but could not identify key points. The content may be too short.')
        return
      }
      setKeyPoints(points)
    } catch {
      setError('Failed to fetch article. The site may block external access.')
    } finally {
      setLoading(false)
    }
  }

  const addToNotes = () => {
    const formatted = keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n\n')
    const prefix = notes.trim() ? notes + '\n\n--- Key Points ---\n\n' : '--- Key Points ---\n\n'
    onNotesChange(prefix + formatted)
  }

  const copyPoints = () => {
    const text = keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      <h2 className="text-2xl font-bold">📰 Article + Notes</h2>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          placeholder="Paste an article URL..."
          className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700
            bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Article URL input"
          onKeyDown={e => e.key === 'Enter' && handleExtract()}
        />
        <button
          onClick={handleExtract}
          disabled={loading || !url.trim()}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-violet-600 text-white text-sm
            font-medium hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          {loading ? 'Extracting...' : 'Extract Key Points'}
        </button>
      </div>

      <p className="text-xs text-amber-600 dark:text-amber-400">
        ⚠️ Some sites block embedding and/or scraping. If extraction fails, try a different article.
      </p>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Key Points Panel */}
      {keyPoints.length > 0 && (
        <div className="p-4 rounded-xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-violet-700 dark:text-violet-300 flex items-center gap-2">
              <Sparkles size={16} /> Key Points ({keyPoints.length})
            </h3>
            <div className="flex gap-2">
              <button onClick={copyPoints}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium
                  bg-violet-100 text-violet-700 dark:bg-violet-800 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-700 transition-colors">
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button onClick={addToNotes}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium
                  bg-violet-600 text-white hover:bg-violet-700 transition-colors">
                Add to Notes
              </button>
            </div>
          </div>
          <ol className="space-y-2">
            {keyPoints.map((point, i) => (
              <li key={i} className="text-sm text-violet-800 dark:text-violet-200 flex gap-2">
                <span className="font-semibold text-violet-500 shrink-0">{i + 1}.</span>
                <span>{point}</span>
              </li>
            ))}
          </ol>
          {fullText && (
            <p className="mt-3 text-xs text-violet-500 dark:text-violet-400">
              Extracted {fullText.length.toLocaleString()} characters from article
            </p>
          )}
        </div>
      )}

      {url ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 flex-1 min-h-0">
          <div className="lg:col-span-3 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
            <iframe
              src={url}
              title="Article viewer"
              className="w-full h-[600px] lg:h-full"
              sandbox="allow-same-origin allow-scripts"
            />
          </div>
          <div className="lg:col-span-2">
            <NoteEditor
              value={notes}
              onChange={onNotesChange}
              placeholder="Take notes on the article..."
              filename="article_notes.txt"
              height="h-[400px] lg:h-[600px]"
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500">
          Paste an article URL above to start studying.
        </div>
      )}
    </div>
  )
}
