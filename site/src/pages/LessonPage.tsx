import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ContextualText } from '../glossary/GlossaryPage'
import { Icon, Piece } from '../Artwork'
import { Chessboard } from '../components/board/Chessboard'
import { NotationReference } from '../components/NotationReference'
import { MoveHistory } from '../components/MoveHistory'
import { PlaybackControls } from '../components/PlaybackControls'
import { CompletionPanel } from '../components/CompletionPanel'
import { CourseNavigation } from '../components/CourseNavigation'
import { positionFromFen } from '../chess/rules'
import { glossaryById } from '../glossary/data'
import { pathFor } from '../library'
import { withKingSafety } from '../chess/kingSafety'
import { outcomeFacts } from '../chess/outcomes'
import { CourseProgress } from '../components/CourseProgress'
import { coursePosition } from '../courses'
import { advance, answerQuestion, attempt, begin, jump, learnView, nextExercise, previous, practiceView, resetBoard,
  retryExercise, selectSection, type Lesson } from '../lessons/lesson'
import type { Appearance } from '../appearance'
import { useAnimationDuration } from '../useAnimationDuration'
import type { LearningProgress, ProgressUpdate } from '../learningProgress'
import './lesson.css'

export function LessonPage({ lesson, lessonId, portrait, appearance, progress, onProgress }: {
  lesson: Lesson, lessonId: string, portrait: string, appearance: Appearance, progress: LearningProgress,
  onProgress: (courseId: string, lessonId: string, update: ProgressUpdate) => void
}) {
  const [state, setState] = useState(() => begin(lesson, 'learn'))
  const playArea = useRef<HTMLDivElement>(null)
  const [flipped, setFlipped] = useState(false)
  const [resetCount, setResetCount] = useState(0)
  const duration = useAnimationDuration(appearance.animation)
  const guideCopy = useRef<HTMLDivElement>(null)
  const { moves, cursor, position } = state.session
  const last = moves[cursor - 1]
  const learn = state.mode === 'learn' ? learnView(lesson, state) : undefined
  const practice = state.mode === 'practice' ? practiceView(lesson, state) : undefined
  const view = learn ?? practice!
  const deviation = learn?.deviation
  const complete = view.complete
  const locked = practice && (practice.solved || complete)
  const onSeek = state.mode === 'learn' ? (ply: number) => setState(jump(state, ply)) : undefined
  const reset = () => {
    setResetCount(count => count + 1)
    setState(current => resetBoard(lesson, current))
  }
  const retry = () => {
    setResetCount(count => count + 1)
    setState(current => current.mode === 'practice' ? retryExercise(lesson, current) : current)
  }
  const restartPractice = () => {
    if (state.mode !== 'practice') return
    if (!window.confirm('Restart this practice session? Its exercise progress will be cleared.')) return
    setResetCount(count => count + 1)
    setState(begin(lesson, 'practice'))
  }
  const move = (uci: string) => setState(current => attempt(lesson, current, uci))
  const diagram = learn?.frame?.diagram
  const comparison = useMemo(() => learn?.frame?.comparison ? positionFromFen(learn.frame.comparison.fen) : undefined, [learn?.frame?.comparison])
  const baseAnnotations = state.mode === 'practice' && (state.hint || practice?.question) ? practice?.annotations : learn?.frame?.annotations
  const showKingSafety = learn?.showKingSafety || (state.mode === 'practice' && (
    (state.hint && (practice?.kingSafety === 'hint' || practice?.kingSafety === 'both')) ||
    (practice?.solved && (practice.kingSafety === 'result' || practice.kingSafety === 'both'))))
  const hideOutcome = state.mode === 'practice' && practice?.question && practice.kingSafety && !state.hint && !practice.solved
  const annotations = useMemo(() => showKingSafety ? withKingSafety(position, baseAnnotations) : baseAnnotations,
    [position, baseAnnotations, showKingSafety])
  const course = coursePosition(lessonId)!
  const nextLesson = course.course.lessons[course.index + 1]
  useEffect(() => {
    onProgress(course.course.id, lessonId, { started: true })
  }, [course.course.id, lessonId, state.mode, onProgress])
  useEffect(() => {
    if (state.mode === 'learn' && learn?.complete) onProgress(course.course.id, lessonId, { learnComplete: true })
    if (state.mode === 'practice' && practice?.complete) onProgress(course.course.id, lessonId, { practiceComplete: true })
  }, [course.course.id, lessonId, state, learn?.complete, practice?.complete, onProgress])

  const drawFacts = lessonId === 'draws' ? outcomeFacts(state.session) : undefined
  const scope = state.mode + ':' + (state.mode === 'learn' ? state.section : state.exercise) + ':' + resetCount
  const copyKey = JSON.stringify([scope, cursor, learn?.frame?.title, learn?.frame?.text, last?.san,
    state.mode === 'practice' && [practice?.objective, practice?.success, state.feedback, state.hint]])
  const previousCopy = useRef(copyKey)
  useLayoutEffect(() => {
    const changed = previousCopy.current !== copyKey
    previousCopy.current = copyKey
    if (!changed || !duration || !guideCopy.current) return
    const animation = guideCopy.current.animate([{ opacity: .65 }, { opacity: 1 }], {
      duration: Math.min(duration, 180), easing: 'ease-out',
    })
    return () => animation.cancel()
  }, [copyKey, duration])

  const glossaryTerm = 'glossaryId' in lesson && lesson.glossaryId ? glossaryById.get(lesson.glossaryId) : undefined
  return <article className="lesson" style={{ '--lesson-duration': duration + 'ms' } as CSSProperties}>
    <div className="lesson-heading">
      <span className="portrait">{["pawn", "knight", "bishop", "rook", "queen", "king"].includes(portrait) ? <Piece id={portrait} /> : <Icon name="fundamentals" />}</span>
      <h1>{lesson.title}</h1>
      <span className={'turn ' + (diagram ? 'diagram' : position.turn)} role="status">
        {diagram ? 'Movement diagram' : hideOutcome ? 'Assess ' + (position.turn === 'w' ? 'White' : 'Black') + '’s position' : position.status}
      </span>
    </div>
    {'sections' in lesson && lesson.directSections && <div className="training-controls">
      {state.mode === 'learn' && <label>Lesson section <select aria-label="Lesson section" value={state.section}
        onChange={event => setState(selectSection(lesson, state, Number(event.target.value)))}>
        {lesson.sections.map((section, index) => <option key={index} value={index}>{state.completedSections.includes(index) ? '✓ ' : ''}{section.title}</option>)}
      </select></label>}
      {state.mode === 'learn' && <button onClick={() => setState(begin(lesson, 'practice'))}>Practice exercises</button>}
      {glossaryTerm && <a href={'#glossary-' + glossaryTerm.id} target="_blank" rel="noopener">Glossary: {glossaryTerm.name}</a>}
      {lesson.relatedLessons?.map(id => <a key={id} href={'#' + id}>{pathFor('#' + id).at(-1)?.title}</a>)}
    </div>}
    <div className="workspace">
      <div className="play-area" ref={playArea}>
        <Chessboard appearance={appearance} position={diagram ?? position} last={diagram ? undefined : last} flipped={flipped} instructional={annotations} motionScope={scope}
          onMove={diagram || locked || practice?.question ? undefined : move}
          onIllegalMove={state.mode === 'practice' && !locked && !practice?.question ? () => setState(current =>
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
            {deviation === undefined && <div className="progress-track">
              <progress aria-label={view.label} value={view.progress} max={view.total} />
              <span aria-hidden="true" style={{ transform: 'scaleX(' + view.progress / view.total + ')' }} />
            </div>}
            <div className="guide-copy" ref={guideCopy}>
              {drawFacts && state.mode === 'learn' && <p className="section-title">
                Recorded occurrences: {drawFacts.repetitions} · Halfmove clock: {drawFacts.halfmoves}
                {drawFacts.insufficientMaterial ? ' · Dead position (insufficient material)' :
                  drawFacts.fivefold || drawFacts.seventyFiveMove ? ' · Automatic draw threshold' :
                  drawFacts.threefold || drawFacts.fiftyMove ? ' · Draw claim threshold' : ''}
              </p>}
              {showKingSafety && <p className="king-safety-legend">
                {appearance.annotations.protection && <span><i className="escape" /> Legal king escape</span>}
                {appearance.annotations.attacks && <>
                  <span><i className="attacked" /> Attacked destination</span>
                  <span><i className="occupied" /> Friendly piece blocks</span>
                </>}
                <span>{position.check ? 'King is in check' : 'King is not in check'} · {position.legal.length} legal {position.legal.length === 1 ? 'move' : 'moves'} overall</span>
              </p>}
              {learn?.sectionTitle && <p className="section-title">{learn.sectionTitle}</p>}
              {deviation !== undefined && <>
                <h2>Explore the position</h2>
                <p>You played {last.san}. Continue playing both sides, or return to the example.</p>
              </>}
              {learn?.complete && <CompletionPanel
                title={nextLesson ? 'Lesson complete' : 'Course complete'}
                summary={showKingSafety && learn.frame ? learn.frame.text : nextLesson
                  ? lessonSummary(course.lesson.title, course.lesson.summary)
                  : `You finished the final lesson in ${course.course.title}. ${lessonSummary(course.lesson.title, course.lesson.summary)}`}>
                <button className="action" onClick={() => setState(begin(lesson, 'practice'))}>Start Practice</button>
                {nextLesson && <a className="secondary" href={'#' + nextLesson.id}>Next Lesson: {nextLesson.title}</a>}
                <button className="secondary" onClick={reset}>Replay Lesson</button>
                {state.mode === 'learn' && learn.canGoBack && <button className="secondary" onClick={() => setState(previous(lesson, state))}>Previous Step</button>}
              </CompletionPanel>}
              {learn?.frame && (!learn.complete || ('sections' in lesson && lesson.directSections)) && <>
                <h2>{learn.frame.title}</h2>
                <p><ContextualText text={learn.frame.text} appearance={appearance} /></p>
                {learn.frame.reference && <NotationReference reference={learn.frame.reference} appearance={appearance} />}
                {comparison && learn.frame.comparison && <div className="tactic-comparison">
                  <Chessboard position={comparison} appearance={appearance} flipped={flipped} instructional={learn.frame.comparison.annotations} allowAnnotations={false} label="Comparison position" />
                  <p>{learn.frame.comparison.caption}</p>
                </div>}

              </>}
              {state.mode === 'practice' && practice && <>
                {complete ? <CompletionPanel
                  title={nextLesson ? 'Practice complete' : 'Course complete'}
                  summary={nextLesson
                    ? `You completed ${practice.progress} of ${practice.total} exercises in ${lesson.title}. ${showKingSafety || ('sections' in lesson && lesson.directSections) ? practice.success ?? '' : ''}`
                    : `You completed the final ${lesson.title} lesson and all ${practice.total} exercises in ${course.course.title}. ${'sections' in lesson && lesson.directSections ? practice.success ?? '' : ''}`}>
                  {nextLesson && <a className="action" href={'#' + nextLesson.id}>Next Lesson: {nextLesson.title} <Icon name="arrow" /></a>}
                </CompletionPanel> : <>
                  {state.feedback === 'correct' &&
                    <p className="correct">Correct! {last && "You played " + last.san + "."}</p>}
                  <h2>{practice.objective}</h2>
                  {practice.question && !practice.solved && <div className="question-options">
                    {practice.question.choices.map(choice => <button key={choice} className="secondary"
                      onClick={() => setState(current => answerQuestion(lesson, current, choice))}>{choice}</button>)}
                  </div>}
                  {practice.success && <p><ContextualText text={practice.success} appearance={appearance} /></p>}
                  {state.feedback === 'illegal' &&
                    <p className="retry">That move is illegal. Select a piece and try a marked destination.</p>}
                  {state.feedback === 'unexpected' &&
                    <p className="retry">{practice.question ? 'That answer misses the goal. Try again.' : 'That’s a legal move, but it misses the goal. Try again.'}</p>}
                  {state.hint && <p className="hint">{practice.hint}</p>}
                </>}
              </>}
            </div>
          </div>
          {state.mode === 'learn' && learn && (deviation !== undefined
            ? <button className="action" onClick={() => setState(jump(state, deviation))}>Return to example</button>
            : learn.complete ? null : <>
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
            {complete ? null
              : practice.solved ? <button className="action" onClick={() => setState(nextExercise(lesson, state))}>
                Next Exercise <Icon name="arrow" />
              </button>
              : <button className="action"
                onClick={() => setState({ ...state, hint: !state.hint })}>
                {state.hint ? 'Hide Hint' : 'Show Hint'}
              </button>}
            <button className="secondary" onClick={retry}>Retry Exercise</button>
            <button className="secondary" onClick={restartPractice}>Restart Practice</button>
            <button className="secondary" onClick={() => setState(begin(lesson, 'learn'))}>Back to Learn</button>
          </>}
        </section>
        <MoveHistory moves={moves} cursor={cursor} onSeek={onSeek} />
      </div>
    </div>
    <CourseNavigation lessonId={lessonId} />
    <CourseProgress course={course.course} progress={progress} />
  </article>
}

function lessonSummary(title: string, summary: string) {
  if (!["Pawn", "Knight", "Bishop", "Rook", "Queen", "King"].includes(title)) return summary
  return `You learned how a ${title.toLowerCase()} ${summary.charAt(0).toLowerCase() + summary.slice(1)}`
}
