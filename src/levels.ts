import type { LevelId } from './types'

export interface Level {
  id: LevelId
  name: string
  /** Peça que representa o nível (peão = mais fraco, rei = mais forte). */
  piece: 'P' | 'N' | 'B' | 'R' | 'Q' | 'K'
  about: string
  /** Tempo máximo de pensamento, em ms. */
  movetime: number
  depth?: number
  /** Limite de força do próprio Stockfish (mínimo aceito por ele: 1320). */
  elo?: number
  /**
   * Para jogar abaixo do mínimo do Stockfish: avalia vários lances e sorteia um,
   * com mais chance para os melhores. Quanto maior "spread", mais erros.
   */
  human?: { candidates: number; spread: number }
}

export const LEVELS: Level[] = [
  {
    id: 'iniciante',
    name: 'Iniciante',
    piece: 'P',
    about: 'Erra bastante e deixa peças soltas. Bom para aprender.',
    movetime: 300,
    depth: 3,
    human: { candidates: 14, spread: 190 },
  },
  {
    id: 'facil',
    name: 'Fácil',
    piece: 'N',
    about: 'Joga com lógica, mas ainda comete deslizes.',
    movetime: 400,
    depth: 4,
    human: { candidates: 10, spread: 150 },
  },
  {
    id: 'medio',
    name: 'Médio',
    piece: 'B',
    about: 'Nível de um bom jogador de clube, perto de 1500 de Elo.',
    movetime: 500,
    elo: 1500,
  },
  {
    id: 'dificil',
    name: 'Difícil',
    piece: 'R',
    about: 'Pune quase todo erro. Perto de 2000 de Elo.',
    movetime: 800,
    elo: 2000,
  },
  {
    id: 'mestre',
    name: 'Mestre',
    piece: 'Q',
    about: 'Força de grande mestre, perto de 2600 de Elo.',
    movetime: 1300,
    elo: 2600,
  },
  {
    id: 'impossivel',
    name: 'Impossível',
    piece: 'K',
    about: 'Stockfish sem freio. Nenhum humano ganha dele.',
    movetime: 3000,
  },
]

export const levelById = (id: LevelId) => LEVELS.find((l) => l.id === id) ?? LEVELS[2]
