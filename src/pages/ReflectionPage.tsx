import NoteEditor from '../components/NoteEditor'

interface Props {
  reflection: string
  onReflectionChange: (val: string) => void
}

export default function ReflectionPage({ reflection, onReflectionChange }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-2xl font-bold">✏️ Reflect on Your Learning</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Take a moment to write about what you learned, what was challenging, and what you want to explore next.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <NoteEditor
            value={reflection}
            onChange={onReflectionChange}
            placeholder="What did I learn today? What was difficult? What do I want to review next time?"
            filename="study_reflection.txt"
            height="h-[500px]"
          />
        </div>
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800">
            <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300 mb-2">💡 Reflection Prompts</p>
            <ul className="text-xs text-indigo-600 dark:text-indigo-400 space-y-2">
              <li>• What are the 3 key takeaways from today?</li>
              <li>• What concept was hardest to understand?</li>
              <li>• How does this connect to what I already know?</li>
              <li>• What questions do I still have?</li>
              <li>• What will I study next time?</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
