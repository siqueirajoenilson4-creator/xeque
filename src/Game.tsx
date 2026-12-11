import { useCallback, useEffect, useRef, useState } from 'react'
import { Board } from './Board'
import { Confirm, Dialog } from './Dialog'
import { engine } from './engine'
import { Icons, Piece } from './icons'
import { levelById } from './levels'
import { BoardPicker, SoundButton, ThemePicker } from './Look'
import { derive, describe, type Snapshot } from './rules'
import { play, type SoundName } from './sound'
import type { Color, GameState, Reason, Result, Settings } from './types'

interface Props {
  game: GameState
  settings: Settings
  onSettings: (patch: Partial<Settings>) => void
  onGame: (game: GameState) => void
  onAgain: () => void
  onHome: () => void
}

const REASONS: Record<Reason, string> = {
  checkmate: 'Xeque-mate',
  stalemate: 'Rei afogado, sem lances possíveis',
  repetition: 'Posição repetida três vezes',
  material: 'Material insuficiente para dar mate',
  fifty: '50 lances sem captura nem avanço de peão',
  resign: 'Você desistiu',
}

const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')

function resultOf(snap: Snapshot, human: Color): Result | null {
  if (!snap.ending) return null
  const { reason, loser } = snap.ending
  return { reason, winner: !loser ? 'draw' : loser === human ? 'robot' : 'human' }
}

export function Game({ game, settings, onSettings, onGame, onAgain, onHome }: Props) {
  const snap = derive(game.moves)
  const robot = other(game.human)
  const level = levelById(game.level)
  const myTurn = !game.result && snap.turn === game.human
  const robotTurn = !game.result && snap.turn === robot

  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [hint, setHint] = useState<{ move: string; name: string } | null>(null)
  const [hinting, setHinting] = useState(false)
  const [dialog, setDialog] = useState<'resign' | 'look' | null>(null)
  const [showResult, setShowResult] = useState(true)
  const hintControl = useRef<AbortController | null>(null)

  // Sempre a versão mais nova, para respostas que chegam depois.
  const latest = useRef({ game, sound: settings.sound, onGame })
  latest.current = { game, sound: settings.sound, onGame }

  const finish = useCallback((next: GameState, sound: SoundName | null) => {
    if (latest.current.sound) {
      if (sound) play(sound)
      if (next.result) play(({ human: 'win', robot: 'lose', draw: 'draw' } as const)[next.result.winner])
    }
    latest.current.onGame(next)
  }, [])

  const makeMove = useCallback(
    (uci: string) => {
      const { game } = latest.current
      if (game.result) return
      const moves = [...game.moves, uci]
      const after = derive(moves)
      finish({ ...game, moves, result: resultOf(after, game.human) }, after.lastKind)
    },
    [finish],
  )

  // Vez do robô: pensa e joga. Se a posição mudar antes, a busca é cancelada.
  useEffect(() => {
    if (!robotTurn) return
    const control = new AbortController()
    setError(false)
    const pause = new Promise((r) => setTimeout(r, 550))
    Promise.all([engine.robotMove(level, game.moves, snap.legal.length === 1, control.signal), pause])
      .then(([move]) => {
        if (!control.signal.aborted) makeMove(move)
      })
      .catch((e) => {
        if (control.signal.aborted) return
        console.error(e)
        setError(true)
      })
    return () => control.abort()
  }, [game.moves, robotTurn, attempt])

  // A dica só vale para a posição em que foi pedida.
  useEffect(
    () => () => {
      hintControl.current?.abort()
      hintControl.current = null
      setHint(null)
      setHinting(false)
    },
    [game.moves, game.result],
  )

  const askHint = async () => {
    if (!myTurn || hinting) return
    const control = new AbortController()
    hintControl.current = control
    setHinting(true)
    setError(false)
    try {
      const move = await engine.hint(game.moves, control.signal)
      if (!control.signal.aborted) setHint({ move, name: describe(game.moves, move) })
    } catch (e) {
      if (!control.signal.aborted) {
        console.error(e)
        setError(true)
      }
    } finally {
      if (!control.signal.aborted) setHinting(false)
    }
  }

  // Desfaz até voltar à vez do jogador: o lance dele e, se já houve, a resposta do robô.
  const myMoves = Math.floor((game.moves.length + (game.human === 'w' ? 1 : 0)) / 2)
  const canUndo = !game.result && myMoves > 0
  const undo = () => onGame({ ...game, moves: game.moves.slice(0, myTurn ? -2 : -1) })

  const resign = () => {
    setDialog(null)
    finish({ ...game, result: { winner: 'robot', reason: 'resign' } }, null)
  }

  const lead = game.human === 'w' ? snap.material : -snap.material
  const inCheck = myTurn && !!snap.checkedKing

  let myStatus = 'Aguarde'
  if (game.result) myStatus = REASONS[game.result.reason]
  else if (hinting) myStatus = 'Procurando o melhor lance'
  else if (hint) myStatus = `Dica: ${hint.name}`
  else if (inCheck) myStatus = 'Você está em xeque!'
  else if (myTurn) myStatus = 'Sua vez'

  const robotStrip = (
    <div className="strip">
      <span className={`avatar ${robot}`}>
        <Piece color={robot} type={level.piece} />
      </span>
      <div className="strip-who">
        <strong>{level.name}</strong>
        <span className="strip-status" role="status">
          {error ? (
            <button className="link" onClick={() => setAttempt((n) => n + 1)}>
              O motor falhou. Tentar de novo
            </button>
          ) : robotTurn ? (
            <>
              Robô pensando
              <span className="dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </>
          ) : (
            'Robô'
          )}
        </span>
      </div>
      <Captured pieces={snap.captured[robot]} color={game.human} lead={-lead} />
    </div>
  )

  const myStrip = (
    <div className="strip">
      <span className={`avatar ${game.human}`}>
        <Piece color={game.human} type="K" />
      </span>
      <div className="strip-who">
        <strong>Você</strong>
        <span className={`strip-status ${inCheck ? 'alert' : ''}`} role="status">
          {myStatus}
        </span>
      </div>
      <Captured pieces={snap.captured[game.human]} color={robot} lead={lead} />
    </div>
  )

  return (
    <main className="game">
      <button className="icon-btn game-back" aria-label="Voltar ao início" title="Voltar ao início" onClick={onHome}>
        {Icons.back}
      </button>
      <MoveList san={snap.san} />
      <div className="game-tools">
        <SoundButton settings={settings} onChange={onSettings} />
        <button className="icon-btn" aria-label="Aparência" title="Aparência" onClick={() => setDialog('look')}>
          {Icons.look}
        </button>
      </div>

      <div className="game-a">{settings.flipped ? myStrip : robotStrip}</div>
      <div className="game-board">
        <Board
          snap={snap}
          human={game.human}
          orientation={settings.flipped ? robot : game.human}
          boardStyle={settings.board}
          active={myTurn}
          hint={hint?.move ?? null}
          onMove={makeMove}
        />
      </div>
      <div className="game-b">{settings.flipped ? robotStrip : myStrip}</div>

      <nav className="actions" aria-label="Ações da partida">
        {game.result ? (
          <>
            <button className="btn primary" onClick={onAgain}>
              Jogar de novo
            </button>
            <button className="btn" onClick={onHome}>
              Configurações
            </button>
          </>
        ) : (
          <>
            <button className="action" disabled={!canUndo} onClick={undo}>
              {Icons.undo}Desfazer
            </button>
            <button className="action" disabled={!myTurn || hinting} onClick={askHint}>
              {Icons.hint}Dica
            </button>
            <button className="action" onClick={() => onSettings({ flipped: !settings.flipped })}>
              {Icons.flip}Virar
            </button>
            <button className="action" onClick={() => setDialog('resign')}>
              {Icons.flag}Desistir
            </button>
            <button className="action" onClick={onHome}>
              {Icons.plus}Nova
            </button>
          </>
        )}
      </nav>

      {dialog === 'resign' && !game.result && (
        <Confirm
          title="Desistir da partida?"
          text={`Conta como derrota no nível ${level.name}.`}
          confirm="Desistir"
          cancel="Continuar jogando"
          onConfirm={resign}
          onClose={() => setDialog(null)}
        />
      )}

      {dialog === 'look' && (
        <Dialog title="Aparência" onClose={() => setDialog(null)}>
          <h2>Tabuleiro</h2>
          <BoardPicker settings={settings} onChange={onSettings} />
          <h2>Tema</h2>
          <ThemePicker settings={settings} onChange={onSettings} />
          <div className="dialog-actions">
            <button className="btn" onClick={() => setDialog(null)}>
              Pronto
            </button>
          </div>
        </Dialog>
      )}

      {game.result && showResult && (
        <ResultDialog
          game={game}
          result={game.result}
          onAgain={onAgain}
          onHome={onHome}
          onClose={() => setShowResult(false)}
        />
      )}
    </main>
  )
}

function Captured({ pieces, color, lead }: { pieces: string[]; color: Color; lead: number }) {
  return (
    <div className="captured">
      <span className="captured-pieces" role="img" aria-label={`Peças capturadas: ${pieces.length}`}>
        {pieces.map((p, i) => (
          <span key={i} className={pieces[i - 1] === p ? 'same' : ''}>
            <Piece color={color} type={p} />
          </span>
        ))}
      </span>
      {lead > 0 && <b>+{lead}</b>}
    </div>
  )
}

function MoveList({ san }: { san: string[] }) {
  const ref = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = ref.current
    el?.scrollTo({ left: el.scrollWidth, top: el.scrollHeight })
  }, [san])

  const rows: string[][] = []
  for (let i = 0; i < san.length; i += 2) rows.push(san.slice(i, i + 2))

  return (
    <ol className="moves" ref={ref} aria-label="Lances da partida" tabIndex={0}>
      {!rows.length && <li className="moves-empty">Nenhum lance ainda</li>}
      {rows.map((row, i) => (
        <li key={i}>
          <span>{i + 1}.</span>
          {row.map((m, j) => (
            <b key={j} className={i * 2 + j === san.length - 1 ? 'now' : ''}>
              {m}
            </b>
          ))}
        </li>
      ))}
    </ol>
  )
}

interface ResultProps {
  game: GameState
  result: Result
  onAgain: () => void
  onHome: () => void
  onClose: () => void
}

const TITLES = { human: 'Você venceu!', robot: 'Você perdeu', draw: 'Empate' }

function ResultDialog({ game, result, onAgain, onHome, onClose }: ResultProps) {
  const level = levelById(game.level)
  const title = TITLES[result.winner]
  const total = Math.ceil(game.moves.length / 2)
  return (
    <Dialog title={title} onClose={onClose} className={`result ${result.winner}`}>
      <div className="result-pieces" aria-hidden="true">
        <span className={result.winner === 'robot' ? 'fallen' : ''}>
          <Piece color={game.human} type="K" />
        </span>
        <span className={result.winner === 'human' ? 'fallen' : ''}>
          <Piece color={other(game.human)} type={level.piece} />
        </span>
      </div>
      <h2>{title}</h2>
      <p>
        {REASONS[result.reason]}.<br />
        Nível {level.name}, {total === 1 ? '1 lance' : `${total} lances`}.
      </p>
      <div className="dialog-actions">
        <button className="btn primary" onClick={onAgain}>
          Jogar de novo
        </button>
        <button className="btn" onClick={onHome}>
          Mudar configurações
        </button>
        <button className="link" onClick={onClose}>
          Ver o tabuleiro
        </button>
      </div>
    </Dialog>
  )
}
