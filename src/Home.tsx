import { useState } from 'react'
import { Chessboard } from 'react-chessboard'
import { Confirm } from './Dialog'
import { Icons, Piece } from './icons'
import { LEVELS, levelById } from './levels'
import { BOARDS, BoardPicker, SidePicker, SoundButton, ThemePicker } from './Look'
import type { ColorChoice, GameState, Score, Settings, Tally } from './types'
import { useInstall } from './useInstall'

interface Props {
  settings: Settings
  score: Score
  /** Partida em andamento, se houver. */
  pending: GameState | null
  onSettings: (patch: Partial<Settings>) => void
  onStart: () => void
  onContinue: () => void
}

const COLORS: { id: ColorChoice; name: string; note: string }[] = [
  { id: 'w', name: 'Brancas', note: 'Você começa' },
  { id: 'random', name: 'Aleatório', note: 'Por sorteio' },
  { id: 'b', name: 'Pretas', note: 'Robô começa' },
]

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

function tallyText(t?: Tally) {
  if (!t) return 'Você ainda não terminou partidas neste nível.'
  return [
    count(t.wins, 'vitória', 'vitórias'),
    count(t.losses, 'derrota', 'derrotas'),
    count(t.draws, 'empate', 'empates'),
  ].join(', ')
}

export function Home({ settings, score, pending, onSettings, onStart, onContinue }: Props) {
  const [asking, setAsking] = useState(false)
  const install = useInstall()
  const level = levelById(settings.level)
  const board = BOARDS[settings.board]
  const start = () => (pending && pending.moves.length > 1 ? setAsking(true) : onStart())

  return (
    <main className="home">
      <div className="home-preview" aria-hidden="true" inert>
        <div className="board">
          <Chessboard
            options={{
              id: 'amostra',
              boardOrientation: (settings.color === 'b') !== settings.flipped ? 'black' : 'white',
              boardStyle: { width: '100%', height: '100%', borderRadius: 'inherit', overflow: 'hidden' },
              lightSquareStyle: { backgroundColor: board.light },
              darkSquareStyle: { backgroundColor: board.dark },
              showNotation: false,
              allowDragging: false,
              allowDrawingArrows: false,
            }}
          />
        </div>
      </div>

      <div className="home-form">
        <header className="home-top">
          <h1>Xeque</h1>
          <SoundButton settings={settings} onChange={onSettings} />
        </header>

        {pending && (
          <button className="resume" onClick={onContinue}>
            <span className={`avatar ${pending.human === 'w' ? 'b' : 'w'}`}>
              <Piece color={pending.human === 'w' ? 'b' : 'w'} type={levelById(pending.level).piece} />
            </span>
            <span className="resume-text">
              <strong>Continuar partida</strong>
              <small>
                Contra {levelById(pending.level).name}, lance {Math.floor(pending.moves.length / 2) + 1}
              </small>
            </span>
            <span className="resume-go">{Icons.back}</span>
          </button>
        )}

        <section>
          <h2>Sua cor</h2>
          <div className="choices three" role="group" aria-label="Sua cor">
            {COLORS.map((c) => (
              <button
                key={c.id}
                aria-pressed={settings.color === c.id}
                className="choice"
                onClick={() => onSettings({ color: c.id })}
              >
                <span className="kings">
                  {c.id !== 'b' && (
                    <span className="w">
                      <Piece color="w" type="K" />
                    </span>
                  )}
                  {c.id !== 'w' && (
                    <span>
                      <Piece color="b" type="K" />
                    </span>
                  )}
                </span>
                {c.name}
                <small>{c.note}</small>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2>Suas peças no tabuleiro</h2>
          <SidePicker settings={settings} onChange={onSettings} />
        </section>

        <section>
          <h2>Força do robô</h2>
          <div className="choices three" role="group" aria-label="Força do robô">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                aria-pressed={settings.level === l.id}
                className="choice"
                onClick={() => onSettings({ level: l.id })}
              >
                <span className="level-piece">
                  <Piece color="b" type={l.piece} />
                </span>
                {l.name}
              </button>
            ))}
          </div>
          <p className="level-about" aria-live="polite">
            {level.about}
            <span>{tallyText(score[level.id])}</span>
          </p>
        </section>

        <section>
          <h2>Tabuleiro</h2>
          <BoardPicker settings={settings} onChange={onSettings} />
        </section>

        <section>
          <h2>Tema</h2>
          <ThemePicker settings={settings} onChange={onSettings} />
        </section>

        <footer className="home-foot">
          {install && (
            <button className="link" onClick={install}>
              Instalar como aplicativo
            </button>
          )}
          <p>
            Motor{' '}
            <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noreferrer">
              Stockfish.js
            </a>
            , software livre sob licença GPLv3.
          </p>
        </footer>

        <div className="home-start">
          <button className="btn primary" onClick={start}>
            Começar partida
          </button>
        </div>
      </div>

      {asking && (
        <Confirm
          title="Começar outra partida?"
          text="A partida em andamento será apagada e não conta no placar."
          confirm="Começar outra"
          cancel="Voltar"
          onConfirm={onStart}
          onClose={() => setAsking(false)}
        />
      )}
    </main>
  )
}
