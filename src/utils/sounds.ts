/**
 * Ambient study sounds using free audio from public URLs.
 * Uses the Web Audio API oscillator as a fallback white-noise generator,
 * and free CC0 audio streams for nature/ambient sounds.
 */

export interface AmbientSound {
  id: string
  label: string
  emoji: string
}

export const AMBIENT_SOUNDS: AmbientSound[] = [
  { id: 'none', label: 'Off', emoji: '🔇' },
  { id: 'white-noise', label: 'White Noise', emoji: '📻' },
  { id: 'brown-noise', label: 'Brown Noise', emoji: '🌊' },
  { id: 'pink-noise', label: 'Pink Noise', emoji: '🌸' },
]

let audioCtx: AudioContext | null = null
let noiseNode: AudioBufferSourceNode | null = null
let gainNode: GainNode | null = null

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  return audioCtx
}

function generateNoise(type: 'white' | 'brown' | 'pink'): AudioBuffer {
  const ctx = getAudioContext()
  const bufferSize = ctx.sampleRate * 2 // 2 seconds, will loop
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)

  if (type === 'white') {
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
  } else if (type === 'brown') {
    let last = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.5
    }
  } else {
    // Pink noise (Voss-McCartney)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
      b6 = white * 0.115926
    }
  }

  return buffer
}

export function playAmbientSound(soundId: string, volume: number = 0.3) {
  stopAmbientSound()

  if (soundId === 'none') return

  const ctx = getAudioContext()
  if (ctx.state === 'suspended') ctx.resume()

  const noiseType = soundId === 'white-noise' ? 'white'
    : soundId === 'brown-noise' ? 'brown' : 'pink'

  const buffer = generateNoise(noiseType)
  noiseNode = ctx.createBufferSource()
  noiseNode.buffer = buffer
  noiseNode.loop = true

  gainNode = ctx.createGain()
  gainNode.gain.value = volume

  noiseNode.connect(gainNode)
  gainNode.connect(ctx.destination)
  noiseNode.start()
}

export function setAmbientVolume(volume: number) {
  if (gainNode) {
    gainNode.gain.value = volume
  }
}

export function stopAmbientSound() {
  if (noiseNode) {
    try { noiseNode.stop() } catch {}
    noiseNode.disconnect()
    noiseNode = null
  }
  if (gainNode) {
    gainNode.disconnect()
    gainNode = null
  }
}
