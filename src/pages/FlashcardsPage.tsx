import { useState } from 'react'
import { FlashCard } from '../types'
import { generateId } from '../utils'
import { Plus, Trash2, RotateCcw } from 'lucide-react'

interface Props {
  cards: FlashCard[]
  onCardsChange: (cards: FlashCard[]) => void
}

export default function FlashcardsPage({ cards, onCardsChange }: Props) {
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [flippedId, setFlippedId] = useState<string | null>(null)
  const [reviewMode, setReviewMode] = useState(false)
  const [reviewIndex, setReviewIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)

  const addCard = () => {
    if (!front.trim() || !back.trim()) return
    const card: FlashCard = {
      id: generateId(),
      front: front.trim(),
      back: back.trim(),
      nextReview: new Date().toISOString(),
      interval: 1,
      easeFactor: 2.5,
    }
    onCardsChange([...cards, card])
    setFront('')
    setBack('')
  }

  const removeCard = (id: string) => {
    onCardsChange(cards.filter(c => c.id !== id))
  }

  const handleReviewAnswer = (quality: number) => {
    const card = cards[reviewIndex]
    let { easeFactor, interval } = card
    easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)))
    if (quality < 3) {
      interval = 1
    } else {
      interval = Math.round(interval * easeFactor)
    }
    const next = new Date()
    next.setDate(next.getDate() + interval)
    const updated = cards.map(c =>
      c.id === card.id ? { ...c, easeFactor, interval, nextReview: next.toISOString() } : c
    )
    onCardsChange(updated)
    setShowAnswer(false)
    if (reviewIndex + 1 < cards.length) {
      setReviewIndex(reviewIndex + 1)
    } else {
      setReviewMode(false)
      setReviewIndex(0)
    }
  }

  if (reviewMode && cards.length > 0) {
    const card = cards[reviewIndex]
    return (
      <div className="flex flex-col items-center gap-6 py-12">
        <h2 className="text-2xl font-bold">📖 Review Mode</h2>
        <p className="text-sm text-gray-500">{reviewIndex + 1} / {cards.length}</p>

        <div
          className="w-full max-w-lg min-h-[200px] flex items-center justify-center p-8 rounded-xl
            bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 cursor-pointer"
          onClick={() => setShowAnswer(!showAnswer)}
          role="button"
          aria-label={showAnswer ? 'Showing answer' : 'Click to reveal answer'}
        >
          <p className="text-xl text-center">{showAnswer ? card.back : card.front}</p>
        </div>

        {!showAnswer ? (
          <p className="text-sm text-gray-400">Click the card to reveal the answer</p>
        ) : (
          <div className="flex gap-3">
            <button onClick={() => handleReviewAnswer(1)}
              className="px-4 py-2 rounded-lg bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 text-sm font-medium hover:bg-red-200">
              Again
            </button>
            <button onClick={() => handleReviewAnswer(3)}
              className="px-4 py-2 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 text-sm font-medium hover:bg-amber-200">
              Hard
            </button>
            <button onClick={() => handleReviewAnswer(4)}
              className="px-4 py-2 rounded-lg bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 text-sm font-medium hover:bg-green-200">
              Good
            </button>
            <button onClick={() => handleReviewAnswer(5)}
              className="px-4 py-2 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 text-sm font-medium hover:bg-blue-200">
              Easy
            </button>
          </div>
        )}

        <button onClick={() => { setReviewMode(false); setReviewIndex(0); setShowAnswer(false) }}
          className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
          Exit Review
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">🗂 Flashcards</h2>
        {cards.length > 0 && (
          <button
            onClick={() => { setReviewMode(true); setReviewIndex(0); setShowAnswer(false) }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            <RotateCcw size={16} /> Review ({cards.length})
          </button>
        )}
      </div>

      {/* Add card form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          value={front}
          onChange={e => setFront(e.target.value)}
          placeholder="Front (question)..."
          className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700
            bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Flashcard front"
        />
        <input
          value={back}
          onChange={e => setBack(e.target.value)}
          placeholder="Back (answer)..."
          className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700
            bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label="Flashcard back"
          onKeyDown={e => e.key === 'Enter' && addCard()}
        />
      </div>
      <button
        onClick={addCard}
        disabled={!front.trim() || !back.trim()}
        className="self-start flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm
          font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <Plus size={16} /> Add Card
      </button>

      {/* Card list */}
      {cards.length === 0 ? (
        <p className="text-gray-400 dark:text-gray-500 text-center py-12">No flashcards yet. Add some above!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map(card => (
            <div
              key={card.id}
              className="relative p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700
                shadow-sm cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setFlippedId(flippedId === card.id ? null : card.id)}
              role="button"
              aria-label={`Flashcard: ${card.front}`}
            >
              <button
                onClick={e => { e.stopPropagation(); removeCard(card.id) }}
                className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 transition-colors"
                aria-label="Delete card"
              >
                <Trash2 size={14} />
              </button>
              <p className="text-sm font-medium mb-1">{flippedId === card.id ? '💡 Answer' : '❓ Question'}</p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {flippedId === card.id ? card.back : card.front}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
