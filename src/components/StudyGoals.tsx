import { useState } from 'react'
import { TodoItem } from '../types'
import { generateId } from '../utils'
import { Plus, Trash2, CheckCircle2, Circle, Target } from 'lucide-react'

interface Props {
  todos: TodoItem[]
  onTodosChange: (todos: TodoItem[]) => void
  dailyGoalMinutes: number
  onDailyGoalChange: (minutes: number) => void
  currentStudyMinutes: number
}

export default function StudyGoals({ todos, onTodosChange, dailyGoalMinutes, onDailyGoalChange, currentStudyMinutes }: Props) {
  const [newTodo, setNewTodo] = useState('')

  const addTodo = () => {
    if (!newTodo.trim()) return
    onTodosChange([...todos, { id: generateId(), text: newTodo.trim(), done: false }])
    setNewTodo('')
  }

  const toggleTodo = (id: string) => {
    onTodosChange(todos.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  const removeTodo = (id: string) => {
    onTodosChange(todos.filter(t => t.id !== id))
  }

  const goalProgress = dailyGoalMinutes > 0
    ? Math.min(100, (currentStudyMinutes / dailyGoalMinutes) * 100)
    : 0
  const completedTasks = todos.filter(t => t.done).length

  return (
    <div className="space-y-4">
      {/* Daily time goal */}
      <div className="p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Target size={16} className="text-indigo-500" /> Daily Study Goal
          </h3>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={480}
              value={dailyGoalMinutes}
              onChange={e => onDailyGoalChange(Number(e.target.value) || 0)}
              className="w-16 px-2 py-1 rounded border border-gray-200 dark:border-gray-700
                bg-gray-50 dark:bg-gray-900 text-xs text-center focus:outline-none focus:ring-1 focus:ring-indigo-500"
              aria-label="Daily goal in minutes"
            />
            <span className="text-xs text-gray-500">min</span>
          </div>
        </div>
        <div className="w-full h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-indigo-500 to-violet-500"
            style={{ width: `${goalProgress}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {Math.round(currentStudyMinutes)} / {dailyGoalMinutes} minutes
          {goalProgress >= 100 && ' ✅ Goal reached!'}
        </p>
      </div>

      {/* Task list */}
      <div className="p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold mb-3 flex items-center justify-between">
          <span>📋 Study Tasks</span>
          {todos.length > 0 && (
            <span className="text-xs font-normal text-gray-500">{completedTasks}/{todos.length} done</span>
          )}
        </h3>

        <div className="flex gap-2 mb-3">
          <input
            value={newTodo}
            onChange={e => setNewTodo(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            placeholder="Add a study task..."
            className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700
              bg-gray-50 dark:bg-gray-900 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            aria-label="New study task"
          />
          <button onClick={addTodo} disabled={!newTodo.trim()}
            className="p-1.5 rounded-lg bg-indigo-600 text-white disabled:opacity-40 hover:bg-indigo-700 transition-colors"
            aria-label="Add task">
            <Plus size={16} />
          </button>
        </div>

        {todos.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-2">No tasks yet</p>
        ) : (
          <ul className="space-y-1.5 max-h-48 overflow-y-auto">
            {todos.map(todo => (
              <li key={todo.id} className="flex items-center gap-2 group">
                <button onClick={() => toggleTodo(todo.id)} className="shrink-0" aria-label={todo.done ? 'Mark incomplete' : 'Mark complete'}>
                  {todo.done
                    ? <CheckCircle2 size={18} className="text-green-500" />
                    : <Circle size={18} className="text-gray-300 dark:text-gray-600" />
                  }
                </button>
                <span className={`flex-1 text-sm ${todo.done ? 'line-through text-gray-400 dark:text-gray-500' : ''}`}>
                  {todo.text}
                </span>
                <button onClick={() => removeTodo(todo.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                  aria-label="Delete task">
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
