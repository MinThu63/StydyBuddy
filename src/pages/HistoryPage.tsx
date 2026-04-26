import { useState, useRef } from 'react'
import { StudySession } from '../types'
import { formatTime, downloadText } from '../utils'
import { Trash2, Download, Upload, Filter } from 'lucide-react'

interface Props {
  sessions: StudySession[]
  onClear: () => void
  onImport: (sessions: StudySession[]) => void
}

export default function HistoryPage({ sessions, onClear, onImport }: Props) {
  const [filterTag, setFilterTag] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Get all unique tags
  const allTags = [...new Set(sessions.flatMap(s => s.tags || []))].sort()

  const filtered = filterTag
    ? sessions.filter(s => (s.tags || []).includes(filterTag))
    : sessions
  const sorted = [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  // Streak calculation
  const uniqueDays = [...new Set(sessions.map(s => s.date))].sort().reverse()
  let streak = 0
  for (let i = 0; i < uniqueDays.length; i++) {
    const expected = new Date()
    expected.setDate(expected.getDate() - i)
    const expectedStr = expected.toISOString().split('T')[0]
    if (uniqueDays[i] === expectedStr) {
      streak++
    } else {
      break
    }
  }

  const handleExport = () => {
    const json = JSON.stringify(sessions, null, 2)
    downloadText(json, 'studybuddy_sessions.json')
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string)
        if (Array.isArray(data)) {
          // Merge: add sessions that don't already exist by id
          const existingIds = new Set(sessions.map(s => s.id))
          const newSessions = data.filter((s: StudySession) => !existingIds.has(s.id))
          if (newSessions.length > 0) {
            onImport([...sessions, ...newSessions])
          }
        }
      } catch {
        alert('Invalid file format. Please import a valid StudyBuddy JSON export.')
      }
    }
    reader.readAsText(file)
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold">📅 Study History</h2>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} disabled={sessions.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/20 transition-colors disabled:opacity-40">
            <Download size={14} /> Export JSON
          </button>
          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20 transition-colors cursor-pointer">
            <Upload size={14} /> Import
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          {sessions.length > 0 && (
            <button onClick={onClear}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors">
              <Trash2 size={14} /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Streak */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-orange-100 to-amber-100 dark:from-orange-900/30 dark:to-amber-900/30
        border border-orange-200 dark:border-orange-800">
        <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">🔥 {streak} day streak</p>
        <p className="text-sm text-orange-500 dark:text-orange-400/70">
          {streak === 0 ? 'Start studying today to begin your streak!' : 'Keep it going!'}
        </p>
      </div>

      {/* Tag filter */}
      {allTags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={14} className="text-gray-400" />
          <button
            onClick={() => setFilterTag(null)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors
              ${!filterTag ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200'}`}
          >
            All
          </button>
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setFilterTag(filterTag === tag ? null : tag)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors
                ${filterTag === tag ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200'}`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {sorted.length === 0 ? (
        <p className="text-gray-400 dark:text-gray-500 text-center py-12">
          {filterTag ? `No sessions tagged "${filterTag}".` : 'No sessions saved yet. Complete a study session and save it from the Summary page.'}
        </p>
      ) : (
        <div className="space-y-3">
          {sorted.map(session => (
            <div key={session.id}
              className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">
                    {new Date(session.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {formatTime(session.durationSeconds)} studied · {session.pomodorosCompleted} 🍅
                  </p>
                </div>
                <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                  <p>{(session.videoNotes + session.pdfNotes + session.articleNotes).trim().split(/\s+/).filter(Boolean).length} words</p>
                </div>
              </div>
              {(session.tags || []).length > 0 && (
                <div className="flex gap-1.5 mt-2">
                  {session.tags.map(tag => (
                    <span key={tag} className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-[10px] text-gray-600 dark:text-gray-400">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
