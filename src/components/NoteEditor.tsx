import { useState, useEffect, useRef } from 'react'
import { Download, Eye, Edit3, Check } from 'lucide-react'
import { downloadText } from '../utils'
import ReactMarkdown from 'react-markdown'

interface NoteEditorProps {
  value: string
  onChange: (val: string) => void
  placeholder?: string
  filename?: string
  height?: string
}

export default function NoteEditor({ value, onChange, placeholder, filename = 'notes.txt', height = 'h-96' }: NoteEditorProps) {
  const [preview, setPreview] = useState(false)
  const [saved, setSaved] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  const words = value.trim() ? value.trim().split(/\s+/).length : 0
  const chars = value.length

  // Auto-save indicator: flash "saved" briefly after typing stops
  useEffect(() => {
    if (!value) return
    setSaved(false)
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setSaved(true), 800)
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }
  }, [value])

  return (
    <div className="flex flex-col gap-2 h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPreview(false)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors
              ${!preview ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            aria-label="Edit mode"
          >
            <Edit3 size={12} /> Edit
          </button>
          <button
            onClick={() => setPreview(true)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors
              ${preview ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            aria-label="Preview mode"
          >
            <Eye size={12} /> Preview
          </button>
        </div>
        {saved && value && (
          <span className="flex items-center gap-1 text-[10px] text-green-600 dark:text-green-400 animate-fade-in">
            <Check size={10} /> Saved
          </span>
        )}
      </div>

      {preview ? (
        <div className={`${height} w-full p-4 rounded-lg border border-gray-200 dark:border-gray-700
          bg-white dark:bg-gray-800 overflow-y-auto prose prose-sm dark:prose-invert max-w-none`}>
          {value ? (
            <ReactMarkdown>{value}</ReactMarkdown>
          ) : (
            <p className="text-gray-400 dark:text-gray-500 italic">Nothing to preview</p>
          )}
        </div>
      ) : (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder || 'Start typing your notes... (Markdown supported)'}
          className={`${height} w-full p-4 rounded-lg border border-gray-200 dark:border-gray-700
            bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
            resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400
            placeholder-gray-400 dark:placeholder-gray-500 text-sm leading-relaxed font-mono`}
          aria-label="Notes editor"
        />
      )}

      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <div className="flex gap-4">
          <span>{words} words</span>
          <span>{chars} characters</span>
          <span className="text-gray-400">Markdown supported</span>
        </div>
        <button
          onClick={() => downloadText(value, filename)}
          disabled={!value}
          className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-indigo-600 text-white text-xs
            hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label={`Download notes as ${filename}`}
        >
          <Download size={14} />
          Download
        </button>
      </div>
    </div>
  )
}
