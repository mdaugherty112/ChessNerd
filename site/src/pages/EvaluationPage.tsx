import { useEffect, useState } from 'react'
import { moveMarks } from '../lessons/examples'
import { classifications } from '../lessons/expansion/evaluation'
import { EvaluationIcon } from '../components/EvaluationIcon'
import { Chessboard } from '../components/board/Chessboard'
import { MoveHistory } from '../components/MoveHistory'
import { PlaybackControls } from '../components/PlaybackControls'
import { CourseNavigation } from '../components/CourseNavigation'
import { CourseProgress } from '../components/CourseProgress'
import { CompletionPanel } from '../components/CompletionPanel'
import { play, seek, start } from '../chess/session'
import { squareCoordinates } from '../chess/coordinates'
import type { Appearance } from '../appearance'
import { lessonRecord, type LearningProgress, type ProgressUpdate } from '../learningProgress'
import { coursePosition } from '../courses'
import './lesson.css'

export function EvaluationPage({ appearance, progress, onProgress }: {
  appearance: Appearance, progress: LearningProgress,
  onProgress: (courseId: string, lessonId: string, update: ProgressUpdate) => void
}) {
  const [category, setCategory] = useState(0)
  const [exampleIndex, setExampleIndex] = useState(0)
  const [session, setSession] = useState(() => start(classifications[0].examples[0].fen))
  const [alternative, setAlternative] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const [scope, setScope] = useState(0)
  const [reviewed, setReviewed] = useState<string[]>([])
  const [definition, setDefinition] = useState<number>()
  const classification = classifications[category]
  const example = classification.examples[exampleIndex]
  const line = alternative ? example.alternative!.line : example.line
  const done = session.cursor >= line.length
  const total = classifications.reduce((count, item) => count + item.examples.length, 0)
  const course = coursePosition('move-symbols')!.course
  const complete = reviewed.length === total
  const courseComplete = complete && course.lessons.every(lesson => lesson.id === "move-symbols" || lessonRecord(progress, course.id, lesson.id).learnComplete)
  useEffect(() => { onProgress(course.id, 'move-symbols', { started: true }) }, [course.id, onProgress])
  useEffect(() => { if (complete) onProgress(course.id, 'move-symbols', { learnComplete: true }) }, [complete, course.id, onProgress])

  function load(category: number, index: number) {
    setCategory(category)
    setExampleIndex(index)
    setAlternative(false)
    setDefinition(undefined)
    setSession(start(classifications[category].examples[index].fen))
    setScope(value => value + 1)
  }
  function advance() {
    const next = play(session, line[session.cursor])
    if (next === session) return
    setSession(next)
    if (!alternative && next.cursor === line.length) {
      const key = classification.id + ':' + exampleIndex
      setReviewed(items => items.includes(key) ? items : [...items, key])
    }
  }
  function better() {
    setAlternative(true)
    setSession(start(example.fen))
    setScope(value => value + 1)
  }
  const first = !alternative && session.cursor > 0 ? session.moves[0] : undefined
  const marker = first && session.cursor === 1 ? squareCoordinates(first.to, flipped) : undefined
  const last = session.moves[session.cursor - 1]
  const nextMove = session.position.legal.find(move => move.uci === line[session.cursor])
  const negative = ['inaccuracy','mistake','blunder','miss'].includes(classification.id)
  const color = negative && !alternative ? 'red' : 'green'
  return <article className="lesson evaluation">
    <div className="lesson-heading"><h1>Move Evaluation Symbols</h1></div>
    <p className="evaluation-intro">Explore illustrative move judgments. Modern analysis labels vary between platforms and positions; these examples explain specific ideas without engine scores. Traditional move-quality symbols are written as commentary alongside SAN.</p>
    <details className="traditional-annotations">
      <summary>Traditional move-quality annotations</summary>
      <p>These symbols express a commentator’s judgment. The traditional !? means an interesting move. ChessNerd’s Tricky label describes a deceptive practical decision independently of the move’s quality. Modern classifications use their own definitions and thresholds, so a traditional symbol does not always correspond to a specific modern label.</p>
      <table aria-label="Traditional annotation symbols">
        <thead><tr><th scope="col">Symbol</th><th scope="col">Meaning</th></tr></thead>
        <tbody>{[['!', 'Strong move'], ['!!', 'Exceptional move'], ['?', 'Mistake'], ['??', 'Serious mistake'],
          ['!?', 'Interesting move'], ['?!', 'Dubious move']].map(([symbol, meaning]) =>
            <tr key={symbol}><th scope="row"><code>{symbol}</code></th><td>{meaning}</td></tr>)}</tbody>
      </table>
    </details>
    <div className="evaluation-list" aria-label="Move classifications">
      {classifications.map((item, index) => <button key={item.id} aria-label={item.title} aria-pressed={category === index}
        onClick={() => load(index, 0)} onMouseEnter={() => setDefinition(index)} onMouseLeave={() => setDefinition(undefined)}
        onFocus={() => setDefinition(index)} onBlur={() => setDefinition(undefined)} title={item.definition}>
        <EvaluationIcon classification={item} /><span>{item.title}</span>
      </button>)}
    </div>
    <p className="evaluation-definition" aria-live="polite">{classifications[definition ?? category].definition}</p>
    <div className="workspace">
      <div className="play-area">
        <Chessboard appearance={appearance} position={session.position} last={last} flipped={flipped}
          motionScope={'evaluation:' + scope} onMove={done ? undefined : uci => { if (uci === line[session.cursor]) advance() }}
          instructional={nextMove ? moveMarks(session.position, nextMove, color) : undefined}
          manual={marker && <span className="evaluation-badge" style={{ left: (marker.column + .77) * 12.5 + '%', top: marker.row * 12.5 + '%' }}><EvaluationIcon classification={classification} /></span>} />
        <PlaybackControls cursor={session.cursor} count={session.moves.length} onSeek={cursor => setSession(seek(session, cursor))}
          onReset={() => load(category, exampleIndex)} onFlip={() => setFlipped(value => !value)} />
      </div>
      <div className="lesson-side">
        <section className="guide panel" aria-label="Lesson guide">
          <div className="guide-label"><EvaluationIcon classification={classification} />{classification.title}<span>{exampleIndex + 1} / {classification.examples.length}</span></div>
          <h2>{example.title}</h2>
          <p>{alternative ? example.alternative!.text : session.cursor ? example.consequence : example.explanation}</p>
          <p className="section-title">{session.position.status}</p>
          {!done && <button className="action" onClick={advance}>{alternative ? (example.alternative?.saferReply ? 'Play Reply Line' : 'Play Better Move') : session.cursor ? 'Show Consequence' : 'Play Demonstration'}</button>}
          {example.alternative && !alternative && session.cursor > 0 && <button className="secondary" onClick={better}>{example.alternative.saferReply ? 'Show Safer Reply' : 'Show Better Move'}</button>}
          {alternative && <button className="secondary" onClick={() => load(category, exampleIndex)}>Return to Example</button>}
          <button className="secondary" onClick={() => load(category, (exampleIndex + 1) % classification.examples.length)}>Next Example</button>
          <button className="secondary" onClick={() => load((category + 1) % classifications.length, 0)}>Next Classification</button>
          <p className="section-title">{reviewed.length} / {total} examples reviewed</p>
          {complete && <CompletionPanel title={courseComplete ? "Course complete" : "Lesson complete"} summary="You reviewed every move evaluation example.">
            <button className="secondary" onClick={() => { setReviewed([]); load(0, 0) }}>Replay Lesson</button>
            <a className="secondary" href="#notation">Return to Notation &amp; Symbols</a>
          </CompletionPanel>}
        </section>
        <MoveHistory moves={session.moves} cursor={session.cursor} onSeek={cursor => setSession(seek(session, cursor))}
          renderMark={ply => !alternative && ply === 1 ? <EvaluationIcon classification={classification} /> : null} />
      </div>
    </div>
    <CourseNavigation lessonId="move-symbols" />
    <CourseProgress course={course} progress={progress} />
  </article>
}
