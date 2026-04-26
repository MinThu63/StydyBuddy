import { PomodoroState } from '../hooks/usePomodoro'
import { Play, Pause, RotateCcw, SkipForward, Settings } from 'lucide-react'
import { useState } from 'react'

interface Props {
  pomodoro: PomodoroState
}

const phaseColors = {
  work: 'text-red-500 dark:text-red-400',
  shortBreak: 'text-green-500 dark:text-green-400',
  longBreak: 'text-blue-500 dark:text-blue-400',
}

const phaseLabels = {
  work: '🔥 Focus Time',
  shortBreak: '☕ Short Break',
  longBreak: '🌴 Long Break',
}

const phaseBg = {
  work: 'from-red-500/10 to-orange-500/10 dark:from-red-900/20 dark:to-orange-900/20',
  shortBreak: 'from-green-500/10 to-emerald-500/10 dark:from-green-900/20 dark:to-emerald-900/20',
  longBreak: 'from-blue-500/10 to-cyan-500/10 dark:from-blue-900/20 dark:to-cyan-900/20',
}

export default function PomodoroPage({ pomodoro }: Props) {
  const [showSettings, setShowSettings] = useState(false)
  const { phase, secondsLeft, isRunning, completedPomodoros } = pomodoro
  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60

  const totalSeconds = phase === 'work'
    ? pomodoro.workMinutes * 60
    : phase === 'shortBreak'
    ? pomodoro.shortBreakMinutes * 60
    : pomodoro.longBreakMinutes * 60
  const progress = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0

  return (
    <div className="flex flex-col items-center gap-8 py-8">
      <h2 className="text-2xl font-bold">🍅 Pomodoro Timer</h2>

      <div className={`w-full max-w-md rounded-2xl bg-gradient-to-br ${phaseBg[phase]} p-8 flex flex-col items-center gap-6`}>
        <p className={`text-lg font-semibold ${phaseColors[phase]}`}>{phaseLabels[phase]}</p>

        {/* Progress ring */}
        <div className="relative w-48 h-48">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"
              className="text-gray-200 dark:text-gray-700" />
            <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
              strokeLinecap="round"
              className={phaseColors[phase]}
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl font-mono font-bold">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {isRunning ? (
            <button onClick={pomodoro.pause}
              className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-shadow"
              aria-label="Pause">
              <Pause size={24} />
            </button>
          ) : (
            <button onClick={pomodoro.start}
              className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-shadow"
              aria-label="Start">
              <Play size={24} />
            </button>
          )}
          <button onClick={pomodoro.skip}
            className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-shadow"
            aria-label="Skip phase">
            <SkipForward size={24} />
          </button>
          <button onClick={pomodoro.reset}
            className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-md hover:shadow-lg transition-shadow"
            aria-label="Reset">
            <RotateCcw size={24} />
          </button>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400">
          Pomodoros completed: <span className="font-semibold">{completedPomodoros}</span>
        </p>
      </div>

      {/* Settings */}
      <button onClick={() => setShowSettings(!showSettings)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
        <Settings size={16} /> {showSettings ? 'Hide' : 'Show'} Settings
      </button>

      {showSettings && (
        <div className="w-full max-w-md grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Work (min)</label>
            <input type="number" min={1} max={120} value={pomodoro.workMinutes}
              onChange={e => pomodoro.setWorkMinutes(Number(e.target.value) || 25)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700
                bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Work duration in minutes"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Short Break</label>
            <input type="number" min={1} max={30} value={pomodoro.shortBreakMinutes}
              onChange={e => pomodoro.setShortBreakMinutes(Number(e.target.value) || 5)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700
                bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Short break duration in minutes"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Long Break</label>
            <input type="number" min={1} max={60} value={pomodoro.longBreakMinutes}
              onChange={e => pomodoro.setLongBreakMinutes(Number(e.target.value) || 15)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700
                bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Long break duration in minutes"
            />
          </div>
        </div>
      )}
    </div>
  )
}
