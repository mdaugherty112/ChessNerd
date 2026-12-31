import { useRef, useState } from 'react'
import { Icon, Piece } from '../Artwork'
import { Chessboard } from '../components/board/Chessboard'
import { MoveHistory } from '../components/MoveHistory'
import { PlaybackControls } from '../components/PlaybackControls'
import { advance, attempt, begin, jump, learnView, previous, type Lesson } from '../lessons/lesson'
import './lesson.css'

export function LessonPage({ lesson, portrait }: { lesson: Lesson, portrait: string }) {
  const [state, setState] = useState(() => begin(lesson, 'learn'))
  const playArea = useRef<HTMLDivElement>(null)
  const [flipped, setFlipped] = useState(false)
  const { moves, cursor, position } = state.session
  const last = moves[cursor - 1]
  const learn = state.mode === 'learn' ? learnView(lesson, state) : undefined
  const practice = state.mode === 'practice' ? state : undefined
  const deviation = learn?.deviation
  const step = lesson.steps[cursor]
  const complete = !step && deviation === undefined
  const onSeek = state.mode === 'learn' ? (ply: number) => setState(jump(state, ply)) : undefined
  const reset = () => setState(begin(lesson, state.mode))
  const move = (uci: string) => setState(current => attempt(lesson, current, uci))
  // The final explanation before a move illustrates the answer to that objective.
  const annotations = practice?.hint ? step.explanations.at(-1)?.annotations : learn?.frame?.annotations

  return <article className="lesson">
    <div className="lesson-heading">
      <span className="portrait"><Piece id={portrait} /></span>
      <h1>{lesson.title}</h1>
      <span className={'turn ' + position.turn} role="status">{position.status}</span>
    </div>
    <div className="workspace">
      <div className="play-area" ref={playArea}>
        <Chessboard position={position} last={last} flipped={flipped} instructional={annotations}
          onMove={practice && complete ? undefined : move}
          onIllegalMove={practice && !complete ? () => setState({ ...practice, feedback: 'illegal' }) : undefined} />
        <PlaybackControls cursor={cursor} count={moves.length} onSeek={onSeek}
          onReset={reset} onFlip={() => setFlipped(value => !value)} />
      </div>
      <div className="lesson-side" onClick={event => {
        // Tapping a guide or history button can leave the board behind the sticky header.
        if (event.detail && (event.target as Element).closest('button')) {
          playArea.current?.scrollIntoView({ block: 'nearest' })
        }
      }}>
        <section className="guide panel" aria-label="Lesson guide">
          <div aria-live="polite" aria-atomic="true">
            <div className="guide-label">
              <Icon name="fundamentals" />
              {deviation !== undefined ? 'Free play' : practice ? 'Practice' : 'Learn'}
              {deviation === undefined && <span>{cursor} / {lesson.steps.length} moves</span>}
            </div>
            {deviation === undefined &&
              <progress aria-label="Moves completed" value={cursor} max={lesson.steps.length} />}
            {deviation !== undefined && <>
              <h2>Explore the position</h2>
              <p>You played {last.san}. Continue playing both sides, or return to the example.</p>
            </>}
            {learn?.frame && <>
              <h2>{learn.frame.title}</h2>
              <p>{learn.frame.text}</p>
            </>}
            {practice && <>
              {practice.feedback === 'correct' &&
                <p className="correct">Correct! You played {last.san}.</p>}
              <h2>{complete ? 'Practice complete' : step.objective}</h2>
              {complete && <p>You completed every move. Play again or review the lesson.</p>}
              {practice.feedback === 'illegal' &&
                <p className="retry">That move is illegal. Select a piece and try a marked destination.</p>}
              {practice.feedback === 'unexpected' &&
                <p className="retry">That’s a legal move, but it misses the goal. Try again.</p>}
              {practice.hint && <p className="hint">{step.hint}</p>}
            </>}
          </div>
          {state.mode === 'learn' && (deviation !== undefined
            ? <button className="action" onClick={() => setState(jump(state, deviation))}>Return to example</button>
            : <>
              {!complete && <button className="action" onClick={() => setState(advance(lesson, state))}>
                {learn?.more ? 'Next Explanation' : 'Next Move'} <Icon name="arrow" />
              </button>}
              {(complete || cursor === 0) && <button className={complete ? 'action' : 'secondary'}
                onClick={() => setState(begin(lesson, 'practice'))}>Start Practice</button>}
              {complete && <button className="secondary" onClick={reset}>Replay Lesson</button>}
              {(cursor > 0 || state.explanation > 0) &&
                <button className="secondary" onClick={() => setState(previous(lesson, state))}>Previous Step</button>}
            </>)}
          {practice && <>
            {complete ? <button className="action" onClick={reset}>Restart Practice</button>
              : <button className="action"
                onClick={() => setState({ ...practice, hint: !practice.hint })}>
                {practice.hint ? 'Hide Hint' : 'Show Hint'}
              </button>}
            <button className="secondary" onClick={() => setState(begin(lesson, 'learn'))}>Back to Learn</button>
          </>}
        </section>
        <MoveHistory moves={moves} cursor={cursor} onSeek={onSeek} />
      </div>
    </div>
  </article>
}
