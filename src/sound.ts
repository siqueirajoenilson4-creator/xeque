// Sons sintetizados na hora: nada para baixar, funciona offline.
let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

// O navegador só libera áudio depois de um toque.
window.addEventListener('pointerdown', () => audio(), { once: true })

/** Batida seca de madeira: ruído curto filtrado + corpo grave. */
function knock(ac: AudioContext, at: number, freq: number, gain: number) {
  const length = Math.floor(ac.sampleRate * 0.06)
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 5
  const noise = ac.createBufferSource()
  noise.buffer = buffer
  const filter = ac.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = freq * 4
  filter.Q.value = 1.2
  const g = ac.createGain()
  g.gain.value = gain
  noise.connect(filter).connect(g).connect(ac.destination)
  noise.start(at)
  tone(ac, at, freq, 0.07, gain * 0.6)
}

function tone(ac: AudioContext, at: number, freq: number, length: number, gain: number) {
  const osc = ac.createOscillator()
  osc.type = 'sine'
  osc.frequency.value = freq
  const g = ac.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(gain, at + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(g).connect(ac.destination)
  osc.start(at)
  osc.stop(at + length + 0.02)
}

export type SoundName = 'move' | 'capture' | 'check' | 'win' | 'lose' | 'draw'

export function play(name: SoundName) {
  const ac = audio()
  if (!ac) return
  const t = ac.currentTime + 0.01
  if (name === 'move') knock(ac, t, 260, 0.5)
  if (name === 'capture') {
    knock(ac, t, 340, 0.7)
    knock(ac, t + 0.055, 200, 0.6)
  }
  if (name === 'check') {
    knock(ac, t, 260, 0.5)
    tone(ac, t + 0.05, 740, 0.22, 0.09)
  }
  const notes = { win: [523, 659, 784], lose: [392, 330, 262], draw: [440, 440] }
  if (name === 'win' || name === 'lose' || name === 'draw')
    notes[name].forEach((f, i) => tone(ac, t + 0.12 + i * 0.13, f, 0.4, 0.09))
}
