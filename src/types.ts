export type Color = 'w' | 'b'
export type ColorChoice = Color | 'random'
export type Theme = 'dark' | 'light'
export type BoardStyle = 'madeira' | 'verde' | 'azul'
export type LevelId = 'iniciante' | 'facil' | 'medio' | 'dificil' | 'mestre' | 'impossivel'

export interface Settings {
  color: ColorChoice
  level: LevelId
  theme: Theme
  board: BoardStyle
  sound: boolean
  /** Jogar de cima para baixo, com o robô embaixo. */
  flipped: boolean
}

export type Reason = 'checkmate' | 'stalemate' | 'repetition' | 'material' | 'fifty' | 'resign'

export interface Result {
  winner: 'human' | 'robot' | 'draw'
  reason: Reason
}

export interface GameState {
  id: number
  human: Color
  level: LevelId
  /** Lances em notação UCI (ex.: "e2e4", "e7e8q"). Toda a posição é derivada daqui. */
  moves: string[]
  result: Result | null
}

export interface Tally {
  wins: number
  losses: number
  draws: number
}

export type Score = Partial<Record<LevelId, Tally>>
