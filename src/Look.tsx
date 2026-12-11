import { Icons } from './icons'
import type { BoardStyle, Settings } from './types'

export const BOARDS: Record<BoardStyle, { name: string; light: string; dark: string }> = {
  madeira: { name: 'Madeira', light: '#ecd3a8', dark: '#a8713f' },
  verde: { name: 'Verde', light: '#ebecd3', dark: '#6f9152' },
  azul: { name: 'Azul', light: '#dde6ee', dark: '#6688ab' },
}

interface Props {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
}

export function BoardPicker({ settings, onChange }: Props) {
  return (
    <div className="choices three" role="group" aria-label="Estilo do tabuleiro">
      {(Object.keys(BOARDS) as BoardStyle[]).map((id) => {
        const { name, light, dark } = BOARDS[id]
        return (
          <button
            key={id}
            aria-pressed={settings.board === id}
            className="choice swatch"
            onClick={() => onChange({ board: id })}
          >
            <span
              className="swatch-board"
              style={{ backgroundImage: `repeating-conic-gradient(${dark} 0 25%, ${light} 0 50%)` }}
            />
            {name}
          </button>
        )
      })}
    </div>
  )
}

export function SidePicker({ settings, onChange }: Props) {
  return (
    <div className="choices two" role="group" aria-label="Suas peças no tabuleiro">
      <button
        aria-pressed={!settings.flipped}
        className="choice inline"
        onClick={() => onChange({ flipped: false })}
      >
        {Icons.sideBottom} Embaixo
      </button>
      <button aria-pressed={settings.flipped} className="choice inline" onClick={() => onChange({ flipped: true })}>
        {Icons.sideTop} Em cima
      </button>
    </div>
  )
}

export function ThemePicker({ settings, onChange }: Props) {
  return (
    <div className="choices two" role="group" aria-label="Tema">
      <button
        aria-pressed={settings.theme === 'dark'}
        className="choice inline"
        onClick={() => onChange({ theme: 'dark' })}
      >
        {Icons.moon} Escuro
      </button>
      <button
        aria-pressed={settings.theme === 'light'}
        className="choice inline"
        onClick={() => onChange({ theme: 'light' })}
      >
        {Icons.sun} Claro
      </button>
    </div>
  )
}

export function SoundButton({ settings, onChange }: Props) {
  const label = settings.sound ? 'Desligar sons' : 'Ligar sons'
  return (
    <button className="icon-btn" aria-label={label} title={label} onClick={() => onChange({ sound: !settings.sound })}>
      {settings.sound ? Icons.soundOn : Icons.soundOff}
    </button>
  )
}
