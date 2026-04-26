export interface StudySession {
  id: string
  date: string
  durationSeconds: number
  videoNotes: string
  pdfNotes: string
  articleNotes: string
  reflection: string
  pomodorosCompleted: number
  tags: string[]
}

export interface FlashCard {
  id: string
  front: string
  back: string
  nextReview: string
  interval: number
  easeFactor: number
}

export type Page = 'video' | 'pdf' | 'article' | 'flashcards' | 'pomodoro' | 'summary' | 'reflection' | 'history' | 'analytics' | 'search'

export interface TodoItem {
  id: string
  text: string
  done: boolean
}
