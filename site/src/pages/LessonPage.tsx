import { useRef, useState } from 'react'
import { Icon, Piece } from '../Artwork'
import { Chessboard } from '../components/board/Chessboard'
import { MoveHistory } from '../components/MoveHistory'
import { PlaybackControls } from '../components/PlaybackControls'
import { advance, attempt, begin, jump, learnView, nextExercise, previous, practiceView, type Lesson } from '../lessons/lesson'
import type { Appearance } from '../appearance'
import './lesson.css'

export function LessonPage({ lesson, portrait, appearance }: { lesson: Lesson, portrait: string, appearance: Appearance }) {
  const [state, setState] = useState(() => begin(lesson, 'learn'))
  const playArea = useRef<HTMLDivElement>(null)
  const [flipped, setFlipped] = useState(false)
  const { moves, cursor, position } = state.session
  const last = moves[cursor - 1]
  const learn = state.mode === 'learn' ? learnView(lesson, state) : undefined
  const practice = state.mode === 'practice' ? practiceView(lesson, state) : undefined
  const view = learn ?? practice!
  const deviation = learn?.deviation
  const complete = view.complete
  const locked = practice && (practice.solved || complete)
  const onSeek = state.mode === 'learn' ? (ply: number) => setState(jump(state, ply)) : undefined
  const reset = () => setState(begin(lesson, state.mode))
  const move = (uci: string) => setState(current => attempt(lesson, current, uci))
  const diagram = learn?.frame?.diagram
  const annotations = state.mode === 'practice' && state.hint ? practice?.annotations : learn?.frame?.annotations

  return <article className="lesson">
    <div className="lesson-heading">
      <span className="portrait"><Piece id={portrait} /></span>
      <h1>{lesson.title}</h1>
      <span className={'turn ' + (diagram ? 'diagram' : position.turn)} role="status">
        {diagram ? 'Movement diagram' : position.status}
      </span>
    </div>
    <div className="workspace">
      <div className="play-area" ref={playArea}>
        <Chessboard appearance={appearance} position={diagram ?? position} last={diagram ? undefined : last} flipped={flipped} instructional={annotations}
          onMove={diagram || locked ? undefined : move}
          onIllegalMove={state.mode === 'practice' && !locked ? () => setState(current =>
            current.mode === 'practice' ? { ...current, feedback: 'illegal' } : current) : undefined} />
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
              {deviation === undefined && <span>{view.progress} / {view.total} {view.unit}</span>}
            </div>
            {deviation === undefined &&
              <progress aria-label={view.label} value={view.progress} max={view.total} />}
            {learn?.sectionTitle && <p className="section-title">{learn.sectionTitle}</p>}
            {deviation !== undefined && <>
              <h2>Explore the position</h2>
              <p>You played {last.san}. Continue playing both sides, or return to the example.</p>
            </>}
            {learn?.frame && <>
              <h2>{learn.frame.title}</h2>
              <p>{learn.frame.text}</p>
            </>}
            {state.mode === 'practice' && practice && <>
              {state.feedback === 'correct' &&
                <p className="correct">Correct! You played {last.san}.</p>}
              <h2>{complete ? 'Practice complete' : practice.objective}</h2>
              {practice.success && <p>{practice.success}</p>}
              {complete && <p>{'exercises' in lesson ? 'You completed every exercise.' : 'You completed every move.'} Play again or review the lesson.</p>}
              {state.feedback === 'illegal' &&
                <p className="retry">That move is illegal. Select a piece and try a marked destination.</p>}
              {state.feedback === 'unexpected' &&
                <p className="retry">That’s a legal move, but it misses the goal. Try again.</p>}
              {state.hint && <p className="hint">{practice.hint}</p>}
            </>}
          </div>
          {state.mode === 'learn' && learn && (deviation !== undefined
            ? <button className="action" onClick={() => setState(jump(state, deviation))}>Return to example</button>
            : <>
              {!complete && <button className="action" onClick={() => setState(advance(lesson, state))}>
                {learn.sectionComplete ? 'Next Section' : learn.more ? 'Next Explanation' : 'Next Move'} <Icon name="arrow" />
              </button>}
              {(complete || learn.atStart) && <button className={complete ? 'action' : 'secondary'}
                onClick={() => setState(begin(lesson, 'practice'))}>Start Practice</button>}
              {complete && <button className="secondary" onClick={reset}>Replay Lesson</button>}
              {learn.canGoBack &&
                <button className="secondary" onClick={() => setState(previous(lesson, state))}>Previous Step</button>}
            </>)}
          {state.mode === 'practice' && practice && <>
            {complete ? <button className="action" onClick={reset}>Restart Practice</button>
              : practice.solved ? <button className="action" onClick={() => setState(nextExercise(lesson, state))}>
                Next Exercise <Icon name="arrow" />
              </button>
              : <button className="action"
                onClick={() => setState({ ...state, hint: !state.hint })}>
                {state.hint ? 'Hide Hint' : 'Show Hint'}
              </button>}
            <button className="secondary" onClick={() => setState(begin(lesson, 'learn'))}>Back to Learn</button>
          </>}
        </section>
        <MoveHistory moves={moves} cursor={cursor} onSeek={onSeek} />
      </div>
    </div>
  </article>
}
