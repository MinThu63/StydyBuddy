import { useCallback, useEffect, useState } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useTimer } from './hooks/useTimer'
import { usePomodoro } from './hooks/usePomodoro'
import { formatTime, generateId, todayStr, downloadText } from './utils'
import { Page, FlashCard, StudySession, TodoItem } from './types'
import Sidebar from './components/Sidebar'
import StudyGoals from './components/StudyGoals'
import AmbientPlayer from './components/AmbientPlayer'
import { FocusModeButton } from './components/FocusMode'
import VideoPage from './pages/VideoPage'
import PdfPage from './pages/PdfPage'
import ArticlePage from './pages/ArticlePage'
import FlashcardsPage from './pages/FlashcardsPage'
import PomodoroPage from './pages/PomodoroPage'
import SummaryPage from './pages/SummaryPage'
import ReflectionPage from './pages/ReflectionPage'
import HistoryPage from './pages/HistoryPage'
import AnalyticsPage from './pages/AnalyticsPage'
import SearchPage from './pages/SearchPage'
import { Save, FileDown, Keyboard, Tag, X } from 'lucide-react'

export default function App() {
  const [page, setPage] = useLocalStorage<Page>('studybuddy-page', 'video')
  const [videoNotes, setVideoNotes] = useLocalStorage('studybuddy-video-notes', '')
  const [pdfNotes, setPdfNotes] = useLocalStorage('studybuddy-pdf-notes', '')
  const [articleNotes, setArticleNotes] = useLocalStorage('studybuddy-article-notes', '')
  const [reflection, setReflection] = useLocalStorage('studybuddy-reflection', '')
  const [flashcards, setFlashcards] = useLocalStorage<FlashCard[]>('studybuddy-flashcards', [])
  const [sessions, setSessions] = useLocalStorage<StudySession[]>('studybuddy-sessions', [])
  const [todos, setTodos] = useLocalStorage<TodoItem[]>('studybuddy-todos', [])
  const [dailyGoalMinutes, setDailyGoalMinutes] = useLocalStorage('studybuddy-daily-goal', 60)
  const [showShortcuts, setShowShortcuts] = useLocalStorage('studybuddy-show-shortcuts', false)
  const [sessionTags, setSessionTags] = useLocalStorage<string[]>('studybuddy-session-tags', [])
  const [focusMode, setFocusMode] = useState(false)

  // Tag input
  const [tagInput, setTagInput] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)

  const timer = useTimer()
  const pomodoro = usePomodoro()

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase()
    if (tag && !sessionTags.includes(tag)) {
      setSessionTags([...sessionTags, tag])
    }
    setTagInput('')
  }

  const removeTag = (tag: string) => {
    setSessionTags(sessionTags.filter(t => t !== tag))
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return

      if (e.altKey) {
        switch (e.key) {
          case 's': e.preventDefault(); timer.isRunning ? timer.pause() : timer.start(); break
          case 'f': e.preventDefault(); setFocusMode(f => !f); break
          case '1': e.preventDefault(); setPage('video'); break
          case '2': e.preventDefault(); setPage('pdf'); break
          case '3': e.preventDefault(); setPage('article'); break
          case '4': e.preventDefault(); setPage('flashcards'); break
          case '5': e.preventDefault(); setPage('pomodoro'); break
          case '6': e.preventDefault(); setPage('summary'); break
          case '7': e.preventDefault(); setPage('reflection'); break
          case '8': e.preventDefault(); setPage('analytics'); break
          case '9': e.preventDefault(); setPage('search'); break
          case '0': e.preventDefault(); setPage('history'); break
          case '/': e.preventDefault(); setShowShortcuts(prev => !prev); break
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [timer, setPage, setShowShortcuts])

  const saveSession = useCallback(() => {
    const session: StudySession = {
      id: generateId(),
      date: todayStr(),
      durationSeconds: timer.seconds,
      videoNotes,
      pdfNotes,
      articleNotes,
      reflection,
      pomodorosCompleted: pomodoro.completedPomodoros,
      tags: sessionTags,
    }
    setSessions(prev => [...prev, session])
    timer.reset()
    pomodoro.reset()
    setVideoNotes('')
    setPdfNotes('')
    setArticleNotes('')
    setReflection('')
    setSessionTags([])
  }, [timer, pomodoro, videoNotes, pdfNotes, articleNotes, reflection, sessionTags, setSessions, setVideoNotes, setPdfNotes, setArticleNotes, setReflection, setSessionTags])

  const exportAllMarkdown = () => {
    const md = [
      `# StudyBuddy Session Export`,
      `**Date:** ${new Date().toLocaleDateString()}`,
      `**Study Time:** ${formatTime(timer.seconds)}`,
      `**Pomodoros:** ${pomodoro.completedPomodoros}`,
      sessionTags.length > 0 ? `**Tags:** ${sessionTags.join(', ')}` : '',
      '',
      '## Video Notes',
      videoNotes || '_No notes_',
      '',
      '## PDF Notes',
      pdfNotes || '_No notes_',
      '',
      '## Article Notes',
      articleNotes || '_No notes_',
      '',
      '## Reflection',
      reflection || '_No reflection_',
      '',
      '## Flashcards',
      ...flashcards.map((c, i) => `${i + 1}. **Q:** ${c.front}  \n   **A:** ${c.back}`),
      '',
      '## Study Tasks',
      ...todos.map(t => `- [${t.done ? 'x' : ' '}] ${t.text}`),
    ].filter(Boolean).join('\n')
    downloadText(md, 'studybuddy_export.md')
  }

  const renderPage = () => {
    switch (page) {
      case 'video': return <VideoPage notes={videoNotes} onNotesChange={setVideoNotes} />
      case 'pdf': return <PdfPage notes={pdfNotes} onNotesChange={setPdfNotes} />
      case 'article': return <ArticlePage notes={articleNotes} onNotesChange={setArticleNotes} />
      case 'flashcards': return <FlashcardsPage cards={flashcards} onCardsChange={setFlashcards} />
      case 'pomodoro': return <PomodoroPage pomodoro={pomodoro} />
      case 'summary': return (
        <SummaryPage
          totalSeconds={timer.seconds}
          videoNotes={videoNotes}
          pdfNotes={pdfNotes}
          articleNotes={articleNotes}
          pomodorosCompleted={pomodoro.completedPomodoros}
        />
      )
      case 'reflection': return <ReflectionPage reflection={reflection} onReflectionChange={setReflection} />
      case 'analytics': return <AnalyticsPage sessions={sessions} />
      case 'search': return <SearchPage videoNotes={videoNotes} pdfNotes={pdfNotes} articleNotes={articleNotes} reflection={reflection} />
      case 'history': return <HistoryPage sessions={sessions} onClear={() => setSessions([])} onImport={setSessions} />
    }
  }

  return (
    <ThemeProvider>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar — hidden in focus mode */}
        {!focusMode && (
          <Sidebar
            currentPage={page}
            onNavigate={setPage}
            timerDisplay={formatTime(timer.seconds)}
            isTimerRunning={timer.isRunning}
          />
        )}

        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Top bar */}
          <div className="shrink-0 bg-gray-50/80 dark:bg-gray-950/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3 pl-10 lg:pl-0">
              {!timer.isRunning ? (
                <button onClick={timer.start}
                  className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-medium hover:bg-green-700 transition-colors">
                  ▶ Start Timer
                </button>
              ) : (
                <button onClick={timer.pause}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-medium hover:bg-amber-700 transition-colors">
                  ⏸ Pause
                </button>
              )}
              <button onClick={timer.reset}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">
                Reset
              </button>

              {focusMode && (
                <span className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  {formatTime(timer.seconds)}
                </span>
              )}

              <FocusModeButton active={focusMode} onToggle={() => setFocusMode(f => !f)} />

              <button onClick={() => setShowShortcuts(p => !p)}
                className="px-2 py-1.5 rounded-lg text-xs text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
                aria-label="Show keyboard shortcuts">
                <Keyboard size={14} />
              </button>
            </div>
            <div className="flex items-center gap-2">
              {/* Session tags */}
              <div className="flex items-center gap-1.5">
                {sessionTags.map(tag => (
                  <span key={tag} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-[10px] font-medium">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-red-500" aria-label={`Remove tag ${tag}`}>
                      <X size={10} />
                    </button>
                  </span>
                ))}
                {showTagInput ? (
                  <input
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') addTag(); if (e.key === 'Escape') setShowTagInput(false) }}
                    onBlur={() => { addTag(); setShowTagInput(false) }}
                    placeholder="tag..."
                    className="w-20 px-2 py-0.5 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    autoFocus
                  />
                ) : (
                  <button onClick={() => setShowTagInput(true)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    aria-label="Add session tag">
                    <Tag size={10} /> + Tag
                  </button>
                )}
              </div>

              <button onClick={exportAllMarkdown}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors">
                <FileDown size={14} /> Export
              </button>
              <button onClick={saveSession}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors">
                <Save size={14} /> Save Session
              </button>
            </div>
          </div>

          {/* Shortcuts modal */}
          {showShortcuts && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowShortcuts(false)}>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-2xl max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold mb-4">⌨️ Keyboard Shortcuts</h3>
                <div className="space-y-2 text-sm">
                  {[
                    ['Alt + S', 'Start/Pause Timer'],
                    ['Alt + F', 'Toggle Focus Mode'],
                    ['Alt + 1', 'Video + Notes'],
                    ['Alt + 2', 'PDF + Notes'],
                    ['Alt + 3', 'Article + Notes'],
                    ['Alt + 4', 'Flashcards'],
                    ['Alt + 5', 'Pomodoro'],
                    ['Alt + 6', 'Summary'],
                    ['Alt + 7', 'Reflection'],
                    ['Alt + 8', 'Analytics'],
                    ['Alt + 9', 'Search Notes'],
                    ['Alt + 0', 'History'],
                    ['Alt + /', 'Toggle Shortcuts'],
                  ].map(([key, desc]) => (
                    <div key={key} className="flex justify-between">
                      <kbd className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-xs font-mono">{key}</kbd>
                      <span className="text-gray-600 dark:text-gray-400">{desc}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => setShowShortcuts(false)}
                  className="mt-4 w-full py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Content area */}
          <div className="flex-1 overflow-y-auto">
            <div className={`flex flex-col lg:flex-row gap-6 p-6 lg:pl-8`}>
              {/* Main content */}
              <div className="flex-1 min-w-0">
                {renderPage()}
              </div>

              {/* Right sidebar widgets — hidden in focus mode */}
              {!focusMode && (
                <div className="w-full lg:w-72 shrink-0 space-y-4">
                  <StudyGoals
                    todos={todos}
                    onTodosChange={setTodos}
                    dailyGoalMinutes={dailyGoalMinutes}
                    onDailyGoalChange={setDailyGoalMinutes}
                    currentStudyMinutes={timer.seconds / 60}
                  />
                  <AmbientPlayer />
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </ThemeProvider>
  )
}
