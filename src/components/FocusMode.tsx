import { X, Maximize2 } from 'lucide-react'

interface Props {
  active: boolean
  onToggle: () => void
}

export function FocusModeButton({ active, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
        ${active
          ? 'bg-violet-600 text-white hover:bg-violet-700'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'
        }`}
      aria-label={active ? 'Exit focus mode' : 'Enter focus mode'}
    >
      {active ? <X size={14} /> : <Maximize2 size={14} />}
      {active ? 'Exit Focus' : 'Focus Mode'}
    </button>
  )
}
