import type { Level } from './levels'

interface SearchOptions {
  moves: string[]
  movetime: number
  depth?: number
  elo?: number
  multipv?: number
}

interface Candidate {
  move: string
  score: number
}

interface SearchResult {
  best: string
  candidates: Candidate[]
}

const ENGINE_URL = `${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`
const LOAD_TIMEOUT = 45_000
const MATE = 1200 // centipeões; teto baixo para os níveis fracos também deixarem passar mates

/** Conversa com o Stockfish num Web Worker, uma busca de cada vez. */
class Engine {
  private worker: Worker | null = null
  private ready: Promise<void> | null = null
  private queue: Promise<unknown> = Promise.resolve()
  private listener: ((line: string) => void) | null = null
  private fail: ((e: Error) => void) | null = null

  private send(cmd: string) {
    this.worker?.postMessage(cmd)
  }

  /** Espera uma linha que satisfaça `done`; falha se o worker quebrar ou demorar demais. */
  private wait(done: (line: string) => boolean, timeout: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const finish = () => {
        clearTimeout(timer)
        this.listener = this.fail = null
      }
      const fail = (e: Error) => {
        finish()
        this.reset()
        reject(e)
      }
      const timer = setTimeout(() => fail(new Error('O motor não respondeu.')), timeout)
      this.fail = fail
      this.listener = (line) => {
        if (!done(line)) return
        finish()
        resolve(line)
      }
    })
  }

  private reset() {
    this.worker?.terminate()
    this.worker = null
    this.ready = null
  }

  private start(): Promise<void> {
    this.ready ??= (async () => {
      const worker = new Worker(new URL(ENGINE_URL, document.baseURI))
      this.worker = worker
      worker.onmessage = (e) => {
        for (const line of String(e.data).split('\n')) this.listener?.(line.trim())
      }
      worker.onerror = () => {
        const error = new Error('O motor não carregou.')
        if (this.fail) this.fail(error)
        else this.reset()
      }
      const ok = this.wait((l) => l === 'readyok', LOAD_TIMEOUT)
      this.send('uci')
      this.send('setoption name Hash value 64')
      this.send('isready')
      await ok
    })()
    return this.ready
  }

  /** Carrega o motor antes da hora, para o primeiro lance sair rápido. */
  warmUp() {
    this.queue = this.queue.then(() => this.start()).catch(() => {})
  }

  search(opts: SearchOptions, signal: AbortSignal): Promise<SearchResult> {
    const run = this.queue.then(async () => {
      signal.throwIfAborted()
      await this.start()
      signal.throwIfAborted()

      const found = new Map<number, Candidate>()
      if (opts.moves.length < 2) this.send('ucinewgame')
      this.send(`setoption name MultiPV value ${opts.multipv ?? 1}`)
      this.send(`setoption name UCI_LimitStrength value ${opts.elo ? 'true' : 'false'}`)
      if (opts.elo) this.send(`setoption name UCI_Elo value ${opts.elo}`)
      this.send(`position startpos${opts.moves.length ? ` moves ${opts.moves.join(' ')}` : ''}`)

      const stop = () => this.send('stop')
      signal.addEventListener('abort', stop, { once: true })
      try {
        const answer = this.wait((line) => {
          const m = line.match(/multipv (\d+) score (cp|mate) (-?\d+).* pv (\S+)/)
          if (m) {
            const n = Number(m[3])
            const score = m[2] === 'mate' ? (n > 0 ? MATE : -MATE) : Math.max(-MATE, Math.min(MATE, n))
            found.set(Number(m[1]), { move: m[4], score })
          }
          return line.startsWith('bestmove')
        }, opts.movetime + 15_000)
        this.send(`go movetime ${opts.movetime}${opts.depth ? ` depth ${opts.depth}` : ''}`)
        const best = (await answer).split(' ')[1]
        signal.throwIfAborted()
        return { best, candidates: [...found.values()] }
      } finally {
        signal.removeEventListener('abort', stop)
      }
    })
    this.queue = run.catch(() => {})
    return run
  }

  async robotMove(level: Level, moves: string[], onlyOne: boolean, signal: AbortSignal): Promise<string> {
    const { best, candidates } = await this.search(
      {
        moves,
        movetime: onlyOne ? 50 : level.movetime,
        depth: level.depth,
        elo: level.elo,
        multipv: level.human?.candidates,
      },
      signal,
    )
    return level.human && candidates.length ? pickLikeHuman(candidates, level.human.spread) : best
  }

  async hint(moves: string[], signal: AbortSignal): Promise<string> {
    return (await this.search({ moves, movetime: 1200 }, signal)).best
  }
}

/** Sorteio ponderado: lances melhores têm mais chance, mas erros acontecem. */
function pickLikeHuman(candidates: Candidate[], spread: number): string {
  const top = Math.max(...candidates.map((c) => c.score))
  const weights = candidates.map((c) => Math.exp((c.score - top) / spread))
  let r = Math.random() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i]
    if (r <= 0) return candidates[i].move
  }
  return candidates[0].move
}

export const engine = new Engine()
