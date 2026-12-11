import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js'
import type { Color, Reason } from './types'

export interface Snapshot {
  fen: string
  turn: Color
  /** Lances já em notação brasileira (C, B, T, D, R). */
  san: string[]
  last: { from: string; to: string } | null
  lastKind: 'move' | 'capture' | 'check' | null
  /** Casa do rei em xeque, se houver. */
  checkedKing: string | null
  legal: { from: string; to: string; capture: boolean; promotion: boolean }[]
  /** Peças que cada cor capturou. */
  captured: Record<Color, PieceSymbol[]>
  /** Positivo = brancas à frente. */
  material: number
  ending: { reason: Reason; loser: Color | null } | null
}

const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
const PT: Record<string, string> = { N: 'C', B: 'B', R: 'T', Q: 'D', K: 'R' }

export const toPortuguese = (san: string) => san.replace(/[NBRQK]/g, (c) => PT[c])

const uci = (m: Move) => m.from + m.to + (m.promotion ?? '')
const parse = (m: string) => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })

// Um único tabuleiro é reaproveitado: só desfaz/refaz os lances que mudaram.
const board = new Chess()
let played: string[] = []
const cache = new WeakMap<string[], Snapshot>()

function sync(moves: string[]) {
  let same = 0
  while (same < played.length && same < moves.length && played[same] === moves[same]) same++
  while (played.length > same) {
    board.undo()
    played.pop()
  }
  for (const m of moves.slice(same)) {
    board.move(parse(m))
    played.push(m)
  }
}

export function derive(moves: string[]): Snapshot {
  const hit = cache.get(moves)
  if (hit) return hit
  sync(moves)

  const history = board.history({ verbose: true })
  const last = history.at(-1)
  const turn = board.turn()
  const inCheck = board.isCheck()
  const captured: Snapshot['captured'] = { w: [], b: [] }
  for (const m of history) if (m.captured) captured[m.color].push(m.captured)
  for (const c of ['w', 'b'] as const) captured[c].sort((a, b) => VALUE[a] - VALUE[b])

  let material = 0
  for (const row of board.board())
    for (const p of row) if (p) material += p.color === 'w' ? VALUE[p.type] : -VALUE[p.type]

  const legal = new Map<string, Snapshot['legal'][number]>()
  for (const m of board.moves({ verbose: true }))
    legal.set(m.from + m.to, { from: m.from, to: m.to, capture: !!m.captured, promotion: !!m.promotion })

  let ending: Snapshot['ending'] = null
  if (board.isCheckmate()) ending = { reason: 'checkmate', loser: turn }
  else if (board.isStalemate()) ending = { reason: 'stalemate', loser: null }
  else if (board.isInsufficientMaterial()) ending = { reason: 'material', loser: null }
  else if (board.isThreefoldRepetition()) ending = { reason: 'repetition', loser: null }
  else if (board.isDrawByFiftyMoves()) ending = { reason: 'fifty', loser: null }

  const snap: Snapshot = {
    fen: board.fen(),
    turn,
    san: history.map((m) => toPortuguese(m.san)),
    last: last ? { from: last.from, to: last.to } : null,
    lastKind: !last ? null : inCheck ? 'check' : last.captured ? 'capture' : 'move',
    checkedKing: inCheck ? (board.findPiece({ type: 'k', color: turn })[0] ?? null) : null,
    legal: [...legal.values()],
    captured,
    material,
    ending,
  }
  cache.set(moves, snap)
  return snap
}

/** Nome do lance em português, sem alterar a partida. */
export function describe(moves: string[], move: string): string {
  sync(moves)
  const m = board.moves({ verbose: true, square: move.slice(0, 2) as Square }).find((x) => uci(x) === move)
  return m ? toPortuguese(m.san) : move
}
