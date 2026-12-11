import { useCallback, useEffect, useRef, useState } from 'react'
import { engine } from './engine'
import { Game } from './Game'
import { Home } from './Home'
import { BOARDS } from './Look'
import { addToScore, loadGame, loadScore, loadSettings, saveGame, saveSettings } from './storage'
import type { Color, GameState, LevelId, Settings } from './types'

const newGame = (human: Color, level: LevelId): GameState => ({
  id: Date.now(),
  human,
  level,
  moves: [],
  result: null,
})

const draw = (): Color => (Math.random() < 0.5 ? 'w' : 'b')

export function App() {
  const [settings, setSettings] = useState(loadSettings)
  const [score, setScore] = useState(loadScore)
  const [game, setGame] = useState(loadGame)
  const [screen, setScreen] = useState<'home' | 'game'>(game ? 'game' : 'home')
  const counted = useRef<number | null>(null)

  useEffect(() => engine.warmUp(), [])

  useEffect(() => {
    saveSettings(settings)
    const root = document.documentElement
    root.dataset.theme = settings.theme
    root.style.setProperty('--sq-light', BOARDS[settings.board].light)
    root.style.setProperty('--sq-dark', BOARDS[settings.board].dark)
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', settings.theme === 'dark' ? '#12181f' : '#e8ecef')
  }, [settings])

  useEffect(() => saveGame(game), [game])

  const patch = useCallback((p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p })), [])

  const update = (next: GameState) => {
    setGame(next)
    // Cada partida entra no placar uma única vez.
    if (next.result && counted.current !== next.id) {
      counted.current = next.id
      setScore(addToScore(loadScore(), next.level, next.result.winner))
    }
  }

  const start = () => {
    setGame(newGame(settings.color === 'random' ? draw() : settings.color, settings.level))
    setScreen('game')
  }

  if (screen === 'game' && game)
    return (
      <Game
        key={game.id}
        game={game}
        settings={settings}
        onSettings={patch}
        onGame={update}
        onAgain={() => setGame(newGame(settings.color === 'random' ? draw() : game.human, game.level))}
        onHome={() => setScreen('home')}
      />
    )

  return (
    <Home
      settings={settings}
      score={score}
      pending={game && !game.result ? game : null}
      onSettings={patch}
      onStart={start}
      onContinue={() => setScreen('game')}
    />
  )
}
