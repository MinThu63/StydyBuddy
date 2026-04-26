import { StudySession } from '../types'
import { formatTime } from '../utils'

interface Props {
  sessions: StudySession[]
}

function getLast7Days(): string[] {
  const days: string[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}

function getWeekLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

function BarChart({ data, label, color }: { data: { key: string; value: number; label: string }[]; label: string; color: string }) {
  const max = Math.max(...data.map(d => d.value), 1)

  return (
    <div className="p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <h3 className="text-sm font-semibold mb-4">{label}</h3>
      <div className="flex items-end gap-2 h-40">
        {data.map(d => (
          <div key={d.key} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-[10px] text-gray-500 dark:text-gray-400">{d.label}</span>
            <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-t-md relative" style={{ height: '120px' }}>
              <div
                className={`absolute bottom-0 w-full rounded-t-md transition-all duration-500 ${color}`}
                style={{ height: `${max > 0 ? (d.value / max) * 100 : 0}%` }}
              />
            </div>
            <span className="text-[10px] font-medium text-gray-600 dark:text-gray-300">
              {d.value > 0 ? d.value : ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AnalyticsPage({ sessions }: Props) {
  const last7 = getLast7Days()

  // Study time per day (minutes)
  const timeData = last7.map(day => {
    const daySessions = sessions.filter(s => s.date === day)
    const totalMin = Math.round(daySessions.reduce((sum, s) => sum + s.durationSeconds, 0) / 60)
    return { key: day, value: totalMin, label: getWeekLabel(day) }
  })

  // Words per day
  const wordsData = last7.map(day => {
    const daySessions = sessions.filter(s => s.date === day)
    const totalWords = daySessions.reduce((sum, s) => {
      const all = (s.videoNotes + ' ' + s.pdfNotes + ' ' + s.articleNotes).trim()
      return sum + (all ? all.split(/\s+/).length : 0)
    }, 0)
    return { key: day, value: totalWords, label: getWeekLabel(day) }
  })

  // Pomodoros per day
  const pomodoroData = last7.map(day => {
    const daySessions = sessions.filter(s => s.date === day)
    const total = daySessions.reduce((sum, s) => sum + s.pomodorosCompleted, 0)
    return { key: day, value: total, label: getWeekLabel(day) }
  })

  // Aggregate stats
  const totalSessions = sessions.length
  const totalStudyTime = sessions.reduce((sum, s) => sum + s.durationSeconds, 0)
  const totalWords = sessions.reduce((sum, s) => {
    const all = (s.videoNotes + ' ' + s.pdfNotes + ' ' + s.articleNotes).trim()
    return sum + (all ? all.split(/\s+/).length : 0)
  }, 0)
  const totalPomodoros = sessions.reduce((sum, s) => sum + s.pomodorosCompleted, 0)
  const avgSessionMin = totalSessions > 0 ? Math.round(totalStudyTime / totalSessions / 60) : 0

  // Top tags
  const tagCounts: Record<string, number> = {}
  sessions.forEach(s => (s.tags || []).forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1 }))
  const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 8)

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold">📈 Study Analytics</h2>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Sessions', value: totalSessions, emoji: '📚' },
          { label: 'Total Study Time', value: formatTime(totalStudyTime), emoji: '⏱' },
          { label: 'Total Words', value: totalWords.toLocaleString(), emoji: '✍️' },
          { label: 'Total Pomodoros', value: totalPomodoros, emoji: '🍅' },
          { label: 'Avg Session', value: `${avgSessionMin} min`, emoji: '📊' },
        ].map(s => (
          <div key={s.label} className="p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-center">
            <p className="text-2xl mb-1">{s.emoji}</p>
            <p className="text-lg font-bold">{s.value}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <BarChart data={timeData} label="📅 Study Minutes (Last 7 Days)" color="bg-indigo-500" />
        <BarChart data={wordsData} label="✍️ Words Written (Last 7 Days)" color="bg-green-500" />
        <BarChart data={pomodoroData} label="🍅 Pomodoros (Last 7 Days)" color="bg-red-500" />
      </div>

      {/* Top tags */}
      {topTags.length > 0 && (
        <div className="p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-semibold mb-3">🏷 Most Studied Subjects</h3>
          <div className="flex flex-wrap gap-2">
            {topTags.map(([tag, count]) => (
              <span key={tag} className="px-3 py-1.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 text-xs font-medium">
                {tag} ({count})
              </span>
            ))}
          </div>
        </div>
      )}

      {sessions.length === 0 && (
        <p className="text-gray-400 dark:text-gray-500 text-center py-8">
          Save some study sessions to see your analytics here.
        </p>
      )}
    </div>
  )
}
