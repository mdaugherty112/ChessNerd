import { useState } from 'react'
import { Icon, Piece } from '../Artwork'
import { play, seek, start } from '../chess/session'
import { Chessboard } from '../components/board/Chessboard'
import { MoveHistory } from '../components/MoveHistory'
import { PlaybackControls } from '../components/PlaybackControls'
import { pawn } from '../lessons/fundamentals/pawn'
import './lesson.css'

export function PawnLesson() {
  const [session, setSession] = useState(() => start(pawn.startingFen))
  const [flipped, setFlipped] = useState(false)
  const { moves, cursor, position } = session
  const last = moves[cursor - 1]
  const deviation = moves.slice(0, cursor).findIndex((move, index) => move.uci !== pawn.steps[index]?.uci)
  const exploring = deviation !== -1
  const next = pawn.steps[cursor]
  const move = (uci: string) => setSession(current => play(current, uci))
  const jump = (ply: number) => setSession(current => seek(current, ply))
  const reset = () => setSession(start(pawn.startingFen))

  return <article className="lesson">
    <div className="lesson-heading">
      <span className="portrait"><Piece id="pawn" /></span>
      <h1>{pawn.title}</h1>
      <span className={'turn ' + position.turn} role="status">{position.status}</span>
    </div>
    <div className="workspace">
      <div className="play-area">
        <Chessboard position={position} last={last} flipped={flipped} onMove={move} />
        <PlaybackControls cursor={cursor} count={moves.length} onSeek={jump}
          onReset={reset} onFlip={() => setFlipped(value => !value)} />
      </div>
      <div className="lesson-side">
        <section className="guide panel">
          <div aria-live="polite">
            <div className="guide-label">
              <Icon name="fundamentals" />
              {exploring ? 'Free play' : next ? 'Guided example' : 'Example complete'}
              {!exploring && <span>{cursor} / {pawn.steps.length}</span>}
            </div>
            {!exploring && <progress aria-label="Moves completed" value={cursor} max={pawn.steps.length} />}
            <h2>{exploring ? 'Explore the position' : cursor < 2 ? 'Moving forward' : 'Capturing diagonally'}</h2>
            <p>{exploring ? 'You played ' + last.san + '. Continue playing both sides, or go back to the point where you left the example.'
              : cursor ? pawn.steps[cursor - 1].explanation : pawn.intro}</p>
            {!exploring && next && <p className="prompt">{next.prompt}</p>}
          </div>
          {exploring ? <button className="action" onClick={() => jump(deviation)}>Return to example</button>
            : next ? <button className="action" onClick={() => move(next.uci)}>Show move <Icon name="arrow" /></button>
            : <button className="action" onClick={reset}>Try again</button>}
        </section>
        <MoveHistory moves={moves} cursor={cursor} onSeek={jump} />
      </div>
    </div>
  </article>
}
