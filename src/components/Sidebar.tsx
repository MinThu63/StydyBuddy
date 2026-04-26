import {
  Video, FileText, Globe, Layers, Timer, BarChart3,
  PenLine, History, Sun, Moon, Menu, X, BookOpen,
  TrendingUp, Search
} from 'lucide-react'
import { Page } from '../types'
import { useTheme } from '../context/ThemeContext'
import { useState } from 'react'
import { getDailyQuote } from '../utils/quotes'

const navItems: { page: Page; label: string; icon: React.ReactNode }[] = [
  { page: 'video', label: 'Video + Notes', icon: <Video size={20} /> },
  { page: 'pdf', label: 'PDF + Notes', icon: <FileText size={20} /> },
  { page: 'article', label: 'Article + Notes', icon: <Globe size={20} /> },
  { page: 'flashcards', label: 'Flashcards', icon: <Layers size={20} /> },
  { page: 'pomodoro', label: 'Pomodoro', icon: <Timer size={20} /> },
  { page: 'summary', label: 'Summary', icon: <BarChart3 size={20} /> },
  { page: 'reflection', label: 'Reflection', icon: <PenLine size={20} /> },
  { page: 'analytics', label: 'Analytics', icon: <TrendingUp size={20} /> },
  { page: 'search', label: 'Search Notes', icon: <Search size={20} /> },
  { page: 'history', label: 'History', icon: <History size={20} /> },
]

interface SidebarProps {
  currentPage: Page
  onNavigate: (page: Page) => void
  timerDisplay: string
  isTimerRunning: boolean
}

export default function Sidebar({ currentPage, onNavigate, timerDisplay, isTimerRunning }: SidebarProps) {
  const { dark, toggle } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const quote = getDailyQuote()

  const nav = (
    <nav className="flex flex-col gap-1 flex-1" role="navigation" aria-label="Main navigation">
      {navItems.map(item => (
        <button
          key={item.page}
          onClick={() => { onNavigate(item.page); setMobileOpen(false) }}
          aria-current={currentPage === item.page ? 'page' : undefined}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
            ${currentPage === item.page
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
            }`}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </nav>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white dark:bg-gray-800 shadow-md"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle navigation"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/40 z-30" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
        flex flex-col p-4 gap-3 transition-transform duration-200 overflow-y-auto
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center gap-2 px-2 mb-1">
          <BookOpen className="text-indigo-600 dark:text-indigo-400" size={28} />
          <h1 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">StudyBuddy</h1>
        </div>

        {/* Timer badge */}
        <div className={`px-3 py-2 rounded-lg text-center font-mono text-lg font-semibold
          ${isTimerRunning
            ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 animate-pulse'
            : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
          }`}>
          ⏱ {timerDisplay}
        </div>

        {nav}

        {/* Daily quote */}
        <div className="px-3 py-2.5 rounded-lg bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20
          border border-indigo-100 dark:border-indigo-800/50">
          <p className="text-xs italic text-indigo-600 dark:text-indigo-400 leading-relaxed">"{quote.text}"</p>
          <p className="text-[10px] text-indigo-400 dark:text-indigo-500 mt-1">— {quote.author}</p>
        </div>

        <button
          onClick={toggle}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {dark ? <Sun size={20} /> : <Moon size={20} />}
          {dark ? 'Light Mode' : 'Dark Mode'}
        </button>
      </aside>
    </>
  )
}
