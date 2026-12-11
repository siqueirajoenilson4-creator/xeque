import { LEVELS } from './levels'
import { derive } from './rules'
import type { GameState, LevelId, Result, Score, Settings } from './types'

const KEYS = { settings: 'xeque:settings', game: 'xeque:game', score: 'xeque:score' }

function read(key: string): any {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Armazenamento cheio ou bloqueado (aba anônima): o jogo segue sem salvar.
  }
}

const oneOf = <T,>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback

const LEVEL_IDS = LEVELS.map((l) => l.id)

export function loadSettings(): Settings {
  const s = read(KEYS.settings) ?? {}
  return {
    color: oneOf(s.color, ['w', 'b', 'random'] as const, 'w'),
    level: oneOf(s.level, LEVEL_IDS, 'medio'),
    theme: oneOf(s.theme, ['dark', 'light'] as const, 'dark'),
    board: oneOf(s.board, ['madeira', 'verde', 'azul'] as const, 'madeira'),
    sound: s.sound !== false,
    flipped: s.flipped === true,
  }
}

export const saveSettings = (s: Settings) => write(KEYS.settings, s)

export function loadGame(): GameState | null {
  const g = read(KEYS.game)
  if (!g || !Array.isArray(g.moves) || !LEVEL_IDS.includes(g.level)) return null
  if (g.human !== 'w' && g.human !== 'b') return null
  try {
    if (derive(g.moves).ending) return null
  } catch {
    return null
  }
  return { id: Number(g.id) || 1, human: g.human, level: g.level, moves: g.moves, result: null }
}

/** Só guarda partidas em andamento. */
export const saveGame = (g: GameState | null) => write(KEYS.game, g && !g.result ? g : null)

export const loadScore = (): Score => read(KEYS.score) ?? {}

export function addToScore(score: Score, level: LevelId, winner: Result['winner']): Score {
  const t = { ...(score[level] ?? { wins: 0, losses: 0, draws: 0 }) }
  if (winner === 'human') t.wins++
  else if (winner === 'robot') t.losses++
  else t.draws++
  const next = { ...score, [level]: t }
  write(KEYS.score, next)
  return next
}
