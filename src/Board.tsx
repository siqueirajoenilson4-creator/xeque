import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Chessboard, defaultArrowOptions, type ChessboardOptions } from 'react-chessboard'
import { Dialog } from './Dialog'
import { Piece } from './icons'
import { BOARDS } from './Look'
import type { Snapshot } from './rules'
import type { BoardStyle, Color } from './types'

interface Props {
  snap: Snapshot
  human: Color
  orientation: Color
  boardStyle: BoardStyle
  /** O jogador pode mover agora? */
  active: boolean
  hint: string | null
  onMove: (uci: string) => void
}

const PROMOTIONS = [
  ['q', 'Dama'],
  ['r', 'Torre'],
  ['b', 'Bispo'],
  ['n', 'Cavalo'],
] as const

const DOT = 'radial-gradient(circle, rgb(16 24 32 / 0.34) 0 22%, transparent 24%)'
const RING = 'radial-gradient(circle, transparent 0 56%, rgb(16 24 32 / 0.34) 57% 68%, transparent 69%)'
const CHECK = 'radial-gradient(circle, rgb(232 38 38 / 0.95) 8%, rgb(220 38 38 / 0.6) 48%, transparent 74%)'
const fill = (color: string) => `linear-gradient(${color}, ${color})`

const COORDINATE: CSSProperties = { fontSize: 'clamp(9px, 2.4cqw, 13px)', fontWeight: 700, opacity: 0.85 }

export function Board({ snap, human, orientation, boardStyle, active, hint, onMove }: Props) {
  const [selected, setSelected] = useState<string | null>(null)
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null)

  useEffect(() => {
    setSelected(null)
    setPromotion(null)
  }, [snap, active])

  /** Tenta jogar; devolve true se o lance foi feito na hora. */
  const tryMove = (from: string, to: string) => {
    const move = active && snap.legal.find((m) => m.from === from && m.to === to)
    if (!move) return false
    if (move.promotion) {
      setPromotion({ from, to })
      return false
    }
    onMove(from + to)
    return true
  }

  const isMine = (piece?: { pieceType: string } | null) => piece?.pieceType[0] === human

  const tap = (square: string, piece: { pieceType: string } | null) => {
    if (!active) return
    if (selected && snap.legal.some((m) => m.from === selected && m.to === square)) {
      tryMove(selected, square)
      return
    }
    setSelected(isMine(piece) && selected !== square ? square : null)
  }

  // A biblioteca guarda a versão antiga destas funções durante o arraste;
  // a ref garante que sempre rode a atual.
  const live = useRef({ tryMove, tap })
  live.current = { tryMove, tap }

  const squareStyles = useMemo(() => {
    const layers: Record<string, string[]> = {}
    const add = (square: string, layer: string) => (layers[square] ??= []).push(layer)
    if (selected) {
      for (const m of snap.legal) if (m.from === selected) add(m.to, m.capture ? RING : DOT)
      add(selected, fill('rgb(255 196 46 / 0.62)'))
    }
    if (snap.checkedKing) add(snap.checkedKing, CHECK)
    if (snap.last) {
      add(snap.last.from, fill('rgb(255 208 66 / 0.4)'))
      add(snap.last.to, fill('rgb(255 208 66 / 0.52)'))
    }
    const styles: Record<string, CSSProperties> = {}
    for (const [square, list] of Object.entries(layers)) styles[square] = { backgroundImage: list.join(', ') }
    return styles
  }, [snap, selected])

  const colors = BOARDS[boardStyle]

  const options: ChessboardOptions = {
    id: 'partida',
    position: snap.fen,
    boardOrientation: orientation === 'w' ? 'white' : 'black',
    boardStyle: { width: '100%', height: '100%', borderRadius: 'inherit', overflow: 'hidden' },
    lightSquareStyle: { backgroundColor: colors.light },
    darkSquareStyle: { backgroundColor: colors.dark },
    lightSquareNotationStyle: { color: colors.dark },
    darkSquareNotationStyle: { color: colors.light },
    alphaNotationStyle: COORDINATE,
    numericNotationStyle: COORDINATE,
    dropSquareStyle: { boxShadow: 'inset 0 0 0 4px rgb(255 255 255 / 0.75)' },
    draggingPieceStyle: { transform: 'scale(1.18)', filter: 'drop-shadow(0 6px 6px rgb(0 0 0 / 0.35))' },
    squareStyles,
    animationDurationInMs: 220,
    dragActivationDistance: 5,
    allowDrawingArrows: false,
    arrows: hint ? [{ startSquare: hint.slice(0, 2), endSquare: hint.slice(2, 4), color: '#6d28d9' }] : [],
    arrowOptions: { ...defaultArrowOptions, opacity: 0.8 },
    canDragPiece: ({ piece }) => active && isMine(piece),
    onPieceDrag: ({ square }) => setSelected(square),
    onPieceDragCancel: () => setSelected(null),
    onPieceDrop: ({ sourceSquare, targetSquare }) => {
      // Soltou na mesma casa: mantém a peça selecionada para tocar no destino.
      if (!targetSquare || targetSquare === sourceSquare) return false
      const done = live.current.tryMove(sourceSquare, targetSquare)
      if (!done) setSelected(null)
      return done
    },
    onSquareClick: ({ square, piece }) => live.current.tap(square, piece),
  }

  return (
    <div className="board">
      <Chessboard options={options} />
      {promotion && (
        <Dialog title="Promover peão" onClose={() => setPromotion(null)}>
          <h2>Promover a</h2>
          <div className="choices promotion">
            {PROMOTIONS.map(([type, name]) => (
              <button key={type} className="choice" onClick={() => onMove(promotion.from + promotion.to + type)}>
                <span className={`promotion-piece ${human}`}>
                  <Piece color={human} type={type} />
                </span>
                {name}
              </button>
            ))}
          </div>
        </Dialog>
      )}
    </div>
  )
}
