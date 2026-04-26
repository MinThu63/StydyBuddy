import { useState, useEffect } from 'react'
import { AMBIENT_SOUNDS, playAmbientSound, stopAmbientSound, setAmbientVolume } from '../utils/sounds'
import { Volume2 } from 'lucide-react'

export default function AmbientPlayer() {
  const [activeSound, setActiveSound] = useState('none')
  const [volume, setVolume] = useState(0.3)

  useEffect(() => {
    return () => stopAmbientSound()
  }, [])

  const handleSoundChange = (soundId: string) => {
    setActiveSound(soundId)
    if (soundId === 'none') {
      stopAmbientSound()
    } else {
      playAmbientSound(soundId, volume)
    }
  }

  const handleVolumeChange = (v: number) => {
    setVolume(v)
    setAmbientVolume(v)
  }

  return (
    <div className="p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
        <Volume2 size={16} className="text-indigo-500" /> Focus Sounds
      </h3>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {AMBIENT_SOUNDS.map(sound => (
          <button
            key={sound.id}
            onClick={() => handleSoundChange(sound.id)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors
              ${activeSound === sound.id
                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            aria-label={`Play ${sound.label}`}
          >
            {sound.emoji} {sound.label}
          </button>
        ))}
      </div>
      {activeSound !== 'none' && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Vol</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={e => handleVolumeChange(Number(e.target.value))}
            className="flex-1 h-1.5 accent-indigo-600"
            aria-label="Volume control"
          />
        </div>
      )}
    </div>
  )
}
