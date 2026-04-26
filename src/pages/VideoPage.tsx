import { useState } from 'react'
import NoteEditor from '../components/NoteEditor'
import { getYouTubeEmbedUrl } from '../utils'

interface Props {
  notes: string
  onNotesChange: (val: string) => void
}

export default function VideoPage({ notes, onNotesChange }: Props) {
  const [url, setUrl] = useState('')
  const embedUrl = url ? getYouTubeEmbedUrl(url) : null

  return (
    <div className="flex flex-col gap-4 h-full">
      <h2 className="text-2xl font-bold">🎥 Video + Notes</h2>

      <input
        type="url"
        value={url}
        onChange={e => setUrl(e.target.value)}
        placeholder="Paste a YouTube URL..."
        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700
          bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-label="Video URL input"
      />

      {embedUrl ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
          <div className="rounded-lg overflow-hidden bg-black aspect-video lg:aspect-auto">
            <iframe
              src={embedUrl}
              title="Study video"
              className="w-full h-full min-h-[300px]"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <NoteEditor
            value={notes}
            onChange={onNotesChange}
            placeholder="Take notes while watching..."
            filename="video_notes.txt"
            height="h-[400px] lg:h-full"
          />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500">
          <p className="text-center">
            {url ? '⚠️ Could not parse video URL. Try a YouTube link.' : 'Paste a YouTube URL above to start studying.'}
          </p>
        </div>
      )}
    </div>
  )
}
