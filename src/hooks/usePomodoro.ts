import { useState, useEffect, useRef, useCallback } from 'react'

export type PomodoroPhase = 'work' | 'shortBreak' | 'longBreak'

export interface PomodoroState {
  phase: PomodoroPhase
  secondsLeft: number
  isRunning: boolean
  completedPomodoros: number
  workMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  start: () => void
  pause: () => void
  reset: () => void
  skip: () => void
  setWorkMinutes: (m: number) => void
  setShortBreakMinutes: (m: number) => void
  setLongBreakMinutes: (m: number) => void
}

export function usePomodoro(): PomodoroState {
  const [workMinutes, setWorkMinutes] = useState(25)
  const [shortBreakMinutes, setShortBreakMinutes] = useState(5)
  const [longBreakMinutes, setLongBreakMinutes] = useState(15)
  const [phase, setPhase] = useState<PomodoroPhase>('work')
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [completedPomodoros, setCompletedPomodoros] = useState(0)
  const intervalRef = useRef<number | null>(null)

  const getPhaseSeconds = useCallback((p: PomodoroPhase) => {
    switch (p) {
      case 'work': return workMinutes * 60
      case 'shortBreak': return shortBreakMinutes * 60
      case 'longBreak': return longBreakMinutes * 60
    }
  }, [workMinutes, shortBreakMinutes, longBreakMinutes])

  const nextPhase = useCallback(() => {
    if (phase === 'work') {
      const newCount = completedPomodoros + 1
      setCompletedPomodoros(newCount)
      if (newCount % 4 === 0) {
        setPhase('longBreak')
        setSecondsLeft(longBreakMinutes * 60)
      } else {
        setPhase('shortBreak')
        setSecondsLeft(shortBreakMinutes * 60)
      }
    } else {
      setPhase('work')
      setSecondsLeft(workMinutes * 60)
    }
  }, [phase, completedPomodoros, workMinutes, shortBreakMinutes, longBreakMinutes])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            nextPhase()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning, nextPhase])

  const start = useCallback(() => setIsRunning(true), [])
  const pause = useCallback(() => setIsRunning(false), [])
  const reset = useCallback(() => {
    setIsRunning(false)
    setPhase('work')
    setSecondsLeft(workMinutes * 60)
    setCompletedPomodoros(0)
  }, [workMinutes])
  const skip = useCallback(() => {
    setIsRunning(false)
    nextPhase()
  }, [nextPhase])

  return {
    phase, secondsLeft, isRunning, completedPomodoros,
    workMinutes, shortBreakMinutes, longBreakMinutes,
    start, pause, reset, skip,
    setWorkMinutes: (m: number) => { setWorkMinutes(m); if (phase === 'work' && !isRunning) setSecondsLeft(m * 60) },
    setShortBreakMinutes: (m: number) => { setShortBreakMinutes(m); if (phase === 'shortBreak' && !isRunning) setSecondsLeft(m * 60) },
    setLongBreakMinutes: (m: number) => { setLongBreakMinutes(m); if (phase === 'longBreak' && !isRunning) setSecondsLeft(m * 60) },
  }
}
