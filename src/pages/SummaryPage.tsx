import { formatTime, downloadText } from '../utils'
import { Download, Clock, PenLine, Hash, Zap } from 'lucide-react'

interface Props {
  totalSeconds: number
  videoNotes: string
  pdfNotes: string
  articleNotes: string
  pomodorosCompleted: number
}

export default function SummaryPage({ totalSeconds, videoNotes, pdfNotes, articleNotes, pomodorosCompleted }: Props) {
  const wordCount = (s: string) => s.trim() ? s.trim().split(/\s+/).length : 0
  const totalWords = wordCount(videoNotes) + wordCount(pdfNotes) + wordCount(articleNotes)
  const totalChars = videoNotes.length + pdfNotes.length + articleNotes.length
  const totalMinutes = totalSeconds / 60
  const wpm = totalMinutes > 0 ? (totalWords / totalMinutes).toFixed(1) : '0'

  const summaryText = [
    `Study Summary`,
    `=============`,
    `Total Study Time: ${formatTime(totalSeconds)}`,
    `Total Words Written: ${totalWords}`,
    `Total Characters: ${totalChars}`,
    `Words per Minute: ${wpm}`,
    `Pomodoros Completed: ${pomodorosCompleted}`,
    ``,
    `--- Video Notes ---`,
    videoNotes || '(none)',
    ``,
    `--- PDF Notes ---`,
    pdfNotes || '(none)',
    ``,
    `--- Article Notes ---`,
    articleNotes || '(none)',
  ].join('\n')

  const stats = [
    { label: 'Study Time', value: formatTime(totalSeconds), icon: <Clock size={20} />, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
    { label: 'Words Written', value: totalWords.toLocaleString(), icon: <PenLine size={20} />, color: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' },
    { label: 'Characters', value: totalChars.toLocaleString(), icon: <Hash size={20} />, color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' },
    { label: 'Words/Min', value: wpm, icon: <Zap size={20} />, color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
  ]

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold">📊 Study Summary</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className={`flex items-center gap-3 p-4 rounded-xl ${s.color}`}>
            {s.icon}
            <div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs opacity-75">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium mb-1">🎥 Video Notes</p>
          <p className="text-xs text-gray-500">{wordCount(videoNotes)} words</p>
        </div>
        <div className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium mb-1">📄 PDF Notes</p>
          <p className="text-xs text-gray-500">{wordCount(pdfNotes)} words</p>
        </div>
        <div className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium mb-1">📰 Article Notes</p>
          <p className="text-xs text-gray-500">{wordCount(articleNotes)} words</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <p className="text-sm text-gray-500">🍅 Pomodoros completed this session: <span className="font-semibold">{pomodorosCompleted}</span></p>
      </div>

      <button
        onClick={() => downloadText(summaryText, 'study_summary.txt')}
        className="self-start flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm
          font-medium hover:bg-indigo-700 transition-colors"
      >
        <Download size={16} /> Download Full Summary
      </button>
    </div>
  )
}
