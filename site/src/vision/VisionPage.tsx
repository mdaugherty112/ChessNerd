import { useEffect, useMemo, useRef, useState } from 'react'
import type { Appearance } from '../appearance'
import { Chessboard } from '../components/board/Chessboard'
import { kingSafetyAnnotations } from '../chess/kingSafety'
import type { Square } from '../chess/rules'
import { squareAt } from '../chess/coordinates'
import { activities, memoryTopic, generateQuestion, relationships, type Activity, type VisionQuestion } from './activities'
import { attacksFrom, diagram, isShortestKnightRoute, knightDestinations, knightDistances, singlePiece, squareColor, sliderDestinations } from './geometry'
import { KnightPathfinder, RoutePlayback } from './KnightPathfinder'
import { emptyVision, finishVision, readVision, saveVision, updateVision, type Stats, type VisionProgress } from './progress'
import './vision.css'

type Orientation = 'White' | 'Black' | 'Random'
type Assistance = 'Visible board' | 'Hide pieces' | 'Hide board'
type Score = { correct: boolean, first: boolean, ms: number, missed: Square[] }

const teaching: Record<string, string[]> = {
  'vision-coordinates': ['The files run from a to h, and ranks run from 1 to 8. A square is named by its file followed by its rank.',
    'From White’s side a1 is bottom left. From Black’s side h8 is bottom left. The square names never change when the board turns.',
    'Use the four central squares d4, e4, d5 and e5 as references. Practice recognizing a square without counting every file.'],
  'vision-colors': ['a1 is dark and h1 is light. Squares alternate along every file and rank. Moving diagonally preserves square color.',
    'Number the files a–h from 1 to 8. If file number plus rank is even, the square is dark; otherwise it is light.',
    'A bishop stays on its original square color for the entire game.'],
  'vision-knight': ['Imagine two squares along a file or rank, then one perpendicular. Four T-shaped branches produce eight possible destinations.',
    'At an edge or corner some branches are unavailable. A knight jumps over intervening pieces and always changes square color.',
    'To visualize routes, think of layers of squares reachable in one, two and three jumps. Several equally short routes may reach the same destination.'],
  'vision-sliding': ['Bishops travel along diagonals with equal changes in file and rank. A bishop always stays on one color.',
    'Rooks travel along a rank or file. On an empty board at most two rook moves connect any pair of squares.',
    'Queens combine both patterns. Sliding pieces stop at the first occupied square. A friendly piece can be defended but cannot be captured.'],
  'vision-attacks': ['Geometric movement describes an empty board pattern. An attack accounts for blockers and pawn capture direction. Friendly occupied squares may be defended.',
    'Pseudo-legal movement respects piece movement and blockers, before checking whether the moving side’s king is left in check.',
    'Legal moves also enforce king safety. A pinned rook may control squares sideways while being forbidden to move there. A king must never move to an attacked square.'],
  'vision-mental': ['Start with a visible piece and imagine its next square before moving it. Read each destination in order and visualize the final position.',
    'After a knight moves, visualize the L pattern at the new square. After a bishop moves, remember its diagonal and square color.',
    'Rooks change file or rank with each move. Gradually hide the starting piece or the entire board, then reveal the route after answering.'],
}

function VisionLearn({ activity, appearance }: { activity: Activity, appearance: Appearance }) {
  const [flipped, setFlipped] = useState(false)
  const [showCoordinates, setCoordinates] = useState(true)
  const attackQuestion = useMemo(() => activity.id === 'vision-attacks' ? generateQuestion(activity, 'Pinned piece movement') : undefined, [activity])
  const [square, setSquare] = useState<Square>(attackQuestion?.from ?? 'd4')
  const [slider, setSlider] = useState<'b' | 'r' | 'q'>('b')
  const [guidance, setGuidance] = useState(true)
  const [blocker, setBlocker] = useState(false)
  const [attackView, setAttackView] = useState('King safety')
  const board = useMemo(() => activity.id === 'vision-knight' ? singlePiece(square, 'n') :
    activity.id === 'vision-sliding' ? blocker ? diagram([[square, { color: 'w', type: slider }],
      [sliderDestinations(square, slider)[0], { color: 'w', type: 'p' }]]) : singlePiece(square, slider) :
      attackQuestion?.board ?? diagram(), [activity, square, slider, blocker, attackQuestion])
  const marks = activity.id === 'vision-knight' ? relationships(square, knightDestinations(square)) :
    activity.id === 'vision-sliding' ? relationships(square, sliderDestinations(square, slider, board.pieces).filter(target => !board.pieces.has(target))) :
    activity.id === 'vision-attacks' && 'fen' in board ? attackView === 'King safety' ? kingSafetyAnnotations(board) :
      relationships(square, attackView === 'Legal moves' ? board.legal.filter(move => move.from === square).map(move => move.to) :
        attackView === 'Defended pieces' ? attacksFrom(board, square).filter(target => board.pieces.get(target)?.color === board.pieces.get(square)?.color && board.pieces.has(target)) :
          attacksFrom(board, square)) :
    activity.id === 'vision-coordinates' ? { squares: { d4: 'green' as const, e4: 'green' as const, d5: 'green' as const, e5: 'green' as const } } : undefined
  return <>
    <div className="workspace">
      <div>
        {activity.id === 'vision-mental' ? <RoutePlayback route={['a1','a5','d5']} piece="r" appearance={appearance} flipped={flipped} /> :
          <Chessboard position={board} flipped={flipped} appearance={appearance} instructional={guidance ? marks : undefined}
            showCoordinates={showCoordinates} onSquareSelect={setSquare} selectedSquares={[square]} label="Board vision teaching board" />}
        <div className="training-controls">
          <button onClick={() => setFlipped(value => !value)}>Flip board</button>
          <button aria-pressed={showCoordinates} onClick={() => setCoordinates(value => !value)}>Coordinates</button>
          <button aria-pressed={guidance} onClick={() => setGuidance(value => !value)}>Guidance</button>
          {activity.id === 'vision-sliding' && <label>Piece <select aria-label="Sliding piece" value={slider} onChange={e => setSlider(e.target.value as typeof slider)}>
            <option value="b">Bishop</option><option value="r">Rook</option><option value="q">Queen</option></select></label>}
          {activity.id === 'vision-sliding' && <button aria-pressed={blocker} onClick={() => setBlocker(value => !value)}>Show blocker</button>}
          {activity.id === 'vision-attacks' && <label>Visualization <select aria-label="Attack visualization" value={attackView} onChange={e => setAttackView(e.target.value)}>
            <option>King safety</option><option>Attacked squares</option><option>Defended pieces</option><option>Legal moves</option></select></label>}
        </div>
        {activity.id === 'vision-coordinates' && <p role="status">{square} is file {square[0]}, rank {square[1]}.</p>}
        {activity.id === 'vision-colors' && <p role="status">{square} is {squareColor(square).toLowerCase()}.</p>}
        {activity.id === 'vision-knight' && <p role="status">{square} has {knightDestinations(square).length} one-move destinations.</p>}
      </div>
      <section className="panel glossary-details"><h2>Learn</h2>{teaching[activity.id].map(text => <p key={text}>{text}</p>)}</section>
    </div>
    {activity.id === 'vision-knight' && <KnightPathfinder appearance={appearance} />}
  </>
}

export function VisionPage({ activity, appearance }: { activity: Activity, appearance: Appearance }) {
  const [mode, setMode] = useState<'learn' | 'practice'>('learn')
  const [variant, setVariant] = useState<string>(activity.variants[0])
  const [orientation, setOrientation] = useState<Orientation>('White')
  const [coordinates, setCoordinates] = useState(false)
  const [timed, setTimed] = useState(false)
  const [assistance, setAssistance] = useState<Assistance>('Visible board')
  const [progress, setProgress] = useState(readVision)
  const [notice, setNotice] = useState('')
  const [questions, setQuestions] = useState<VisionQuestion[]>([])
  const [orientations, setOrientations] = useState<boolean[]>([])
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<Score[]>([])
  const [remaining, setRemaining] = useState(60)
  const [finished, setFinished] = useState(false)
  const sessionStart = useRef(0)
  const key = activity.id + '/' + variant + '/' + orientation + '/' + (coordinates ? 'labels' : 'hidden') + '/' + (timed ? 'timed' : 'untimed') + '/' + assistance
  const current = questions[index]
  const running = !!current && !finished && mode === 'practice'
  const correct = results.filter(result => result.correct).length
  const firstCorrect = results.filter(result => result.first).length
  function persist(next: VisionProgress) {
    setProgress(next)
    setNotice(saveVision(next) ? '' : 'Progress is available for this session. Browser storage is unavailable.')
  }
  function begin() {
    setQuestions(Array.from({ length: 10 }, () => generateQuestion(activity, variant)))
    setOrientations(Array.from({ length: 10 }, () => orientation === 'Black' || (orientation === 'Random' && Math.random() < .5)))
    setIndex(0); setResults([]); setRemaining(60); setFinished(false); sessionStart.current = Date.now()
  }
  function finish() {
    setFinished(true)
    persist(finishVision(progress, key, correct, Math.max(0, Date.now() - sessionStart.current)))
  }
  useEffect(() => {
    if (!running || !timed) return
    const timer = window.setInterval(() => setRemaining(Math.max(0, 60 - Math.floor((Date.now() - sessionStart.current) / 1000))), 200)
    return () => window.clearInterval(timer)
  }, [running, timed])
  useEffect(() => { if (running && timed && remaining <= 0) finish() }, [remaining, running, timed])
  function score(result: Score) {
    if (results.length > index || finished) return
    setResults(previous => [...previous, result])
    persist(updateVision(progress, key, result))
  }
  function next() {
    if (index === questions.length - 1) finish()
    else setIndex(value => value + 1)
  }
  const stats = progress.activities[key]
  return <article className="training-page vision-page">
    <h1>{activity.title}</h1><p>{activity.summary}</p>
    <div className="training-controls" role="group" aria-label="Training mode">
      <button aria-pressed={mode === 'learn'} onClick={() => { setMode('learn'); setQuestions([]) }}>Learn</button>
      <button aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>Practice</button>
    </div>
    {mode === 'learn' ? <VisionLearn activity={activity} appearance={appearance} /> : <>
      {!running && !finished && <>
        <div className="training-controls">
          <label>Exercise <select aria-label="Exercise type" value={variant} onChange={e => setVariant(e.target.value)}>{activity.variants.map(item => <option key={item}>{item}</option>)}</select></label>
          <label>Orientation <select aria-label="Board orientation" value={orientation} onChange={e => setOrientation(e.target.value as Orientation)}>
            <option>White</option><option>Black</option><option>Random</option></select></label>
          <label className="training-check"><input type="checkbox" checked={coordinates} onChange={e => setCoordinates(e.target.checked)} /> Show coordinates</label>
          <label className="training-check"><input type="checkbox" checked={timed} onChange={e => setTimed(e.target.checked)} /> 60-second session</label>
          {(activity.id === 'vision-mental' || activity.id === 'vision-colors') && <label>Visual assistance <select aria-label="Visual assistance" value={assistance} onChange={e => setAssistance(e.target.value as Assistance)}>
            <option>Visible board</option><option>Hide pieces</option><option>Hide board</option></select></label>}
        </div>
        <button className="action" onClick={begin}>Start practice</button>
        <VisionStatistics stats={stats} title={variant} />
        {notice && <p role="status">{notice}</p>}
        <button onClick={() => { if (window.confirm('Reset all Board Vision activity results?')) persist(emptyVision()) }}>Reset Board Vision progress</button>
      </>}
      {running && <><div className="training-controls"><progress aria-label="Exercise progress" value={results.length} max={questions.length} />
        <span>{index + 1} / {questions.length}{timed ? ' · ' + remaining + 's remaining' : ''}</span>
        <button onClick={finish}>End session</button></div>
        <VisionExercise key={index} question={current} appearance={appearance} flipped={orientations[index]} coordinates={coordinates}
          assistance={assistance} onScore={score} onNext={next} />
      </>}
      {finished && <section className="panel training-result"><h2>Session complete</h2>
        <p>{correct} / {results.length} correct · {firstCorrect} unassisted first attempts · {results.length} of {questions.length} exercises completed.</p>
        <p>Average response time {results.length ? Math.round(results.reduce((sum, result) => sum + result.ms, 0) / results.length / 100) / 10 : 0}s.</p>
        <VisionStatistics stats={stats} title={variant} />
        <div className="training-controls"><button onClick={() => { setFinished(false); setQuestions([]) }}>New session</button><button onClick={begin}>Try again</button></div>
      </section>}
    </>}
    <BoardVisionNavigation current={activity.id} />
  </article>
}

function VisionExercise({ question: q, appearance, flipped, coordinates, assistance, onScore, onNext }: {
  question: VisionQuestion, appearance: Appearance, flipped: boolean, coordinates: boolean, assistance: Assistance,
  onScore: (score: Score) => void, onNext: () => void
}) {
  const [selected, setSelected] = useState<Square[]>(q.mode === 'route' ? [q.from!] : [])
  const [feedback, setFeedback] = useState<boolean>()
  const [hint, setHint] = useState(0)
  const [message, setMessage] = useState('')
  const [invalid, setInvalid] = useState(false)
  const started = useRef(performance.now())
  const hidden = assistance === 'Hide board' && q.mode === 'choice' && !q.marked
  const blank = useMemo(() => diagram(), [])
  const displayed = assistance === 'Hide pieces' && feedback === undefined ? blank : q.board
  const reveal = feedback !== undefined ? q.reveal : q.mode === 'route' && hint >= 2 ?
    relationships(selected.at(-1)!, knightDestinations(selected.at(-1)!).filter(square => knightDistances(q.to!).get(square) === knightDistances(q.to!).get(selected.at(-1)!)! - 1)) : undefined
  function submit(value: string[]) {
    if (feedback !== undefined) return
    const correct = q.mode === 'route' ? isShortestKnightRoute(value as Square[], q.from!, q.to!) :
      q.mode === 'set' ? value.length === q.answers.length && value.every(square => q.answers.includes(square)) :
      q.answers.includes(value[0])
    setFeedback(correct)
    const missed = correct ? [] : q.square ? [q.square] : q.mode === 'set' ?
      [...q.answers.filter(square => !value.includes(square)), ...value.filter(square => !q.answers.includes(square))].filter(square => /^[a-h][1-8]$/.test(square)) as Square[] :
      q.from ? [q.from] : []
    onScore({ correct, first: correct && !hint && !invalid, ms: Math.round(performance.now() - started.current), missed })
  }
  function select(square: Square) {
    if (feedback !== undefined || q.mode === 'choice') return
    if (q.mode === 'route') {
      if (!knightDestinations(selected.at(-1)!).includes(square)) {
        setInvalid(true); setMessage('That is not a knight jump.'); return
      }
      setMessage(''); setSelected(previous => [...previous, square])
    } else if (q.mode === 'set') setSelected(previous => previous.includes(square) ? previous.filter(item => item !== square) : [...previous, square])
    else { setSelected([square]); submit([square]) }
  }
  const route = q.sequence ?? (q.mode === 'route' ? q.answers as Square[] : undefined)
  const playback = route && feedback !== undefined
  return <section className="panel training-question">
    <div className={hidden && feedback === undefined ? 'vision-hidden' : 'workspace'}>
      <div>
        {playback ? <RoutePlayback route={route} piece={q.piece ?? 'n'} appearance={appearance} flipped={flipped} /> : (!hidden || feedback !== undefined) &&
          <Chessboard position={displayed} appearance={appearance} flipped={flipped} showCoordinates={coordinates || hint >= 2}
            instructional={reveal} selectedSquares={[...(q.marked ?? []), ...selected, ...(q.to && q.mode === 'route' ? [q.to] : [])]}
            onSquareSelect={q.mode !== 'choice' && feedback === undefined ? select : undefined} label="Board Vision exercise board" />}
        {q.mode === 'route' && feedback === undefined && <p>{selected.join(' → ')}</p>}
      </div>
      <div><h2>{q.prompt}</h2>
        {feedback === undefined && <>
          {q.mode === 'choice' && <div className="training-options">{q.options?.map(option => <button key={option} onClick={() => submit([option])}>{option}</button>)}</div>}
          {(q.mode === 'set' || q.mode === 'route') && <div className="training-controls">
            <button className="action" onClick={() => submit(selected)}>Check answer</button>
            <button onClick={() => setSelected(q.mode === 'route' ? [q.from!] : [])}>Clear selection</button>
            {q.mode === 'route' && <button disabled={selected.length < 2} onClick={() => setSelected(previous => previous.slice(0,-1))}>Undo jump</button>}
          </div>}
          <button onClick={() => setHint(value => Math.min(value + 1, 2))}>Show hint</button>
          {!!hint && <p role="status">{q.hint}</p>}
          {message && <p role="status">{message}</p>}
        </>}
        {feedback !== undefined && <><div className="training-feedback" role="status">
          <strong>{feedback ? 'Correct!' : 'Incorrect'}</strong><p>{q.explanation}</p>
          {!feedback && q.mode !== 'any' && <p>Answer {q.answers.length ? q.answers.join(', ') : 'No pieces or squares'}.</p>}
        </div><button className="action" onClick={onNext}>Next exercise</button></>}
      </div>
    </div>
  </section>
}

function VisionStatistics({ stats, title }: { stats?: Stats, title: string }) {
  return <section className="vision-stats"><h3>{title} results</h3>
    {!stats ? <p>No exercises completed for these settings yet.</p> : <>
      <p>{stats.attempts} exercises · {Math.round(stats.correct / Math.max(1, stats.attempts) * 100)}% accuracy · {Math.round(stats.firstCorrect / Math.max(1, stats.attempts) * 100)}% unassisted first-attempt accuracy</p>
      <p>Average response {(stats.totalMs / Math.max(1, stats.attempts) / 1000).toFixed(1)}s · Best session {stats.best} correct · {stats.sessions} sessions</p>
      <h4>Frequently missed squares</h4>
      <div className="vision-heatmap" role="img" aria-label="Missed square counts from White’s perspective">
        {Array.from({ length: 64 }, (_, i) => {
          const square = squareAt(Math.floor(i / 8), i % 8, false)!
          const count = stats.missed[square] ?? 0
          return <span key={square} aria-label={square + ': ' + count + ' misses'} title={square + ': ' + count + ' misses'}
            style={{ background: count ? 'color-mix(in srgb, #c83829 ' + Math.min(90, count * 20) + '%, var(--paper))' : 'var(--tint)' }}>{square}<br />{count}</span>
        })}
      </div>
    </>}
  </section>
}

export function BoardVisionNavigation({ current }: { current: string }) {
  return <nav className="training-controls" aria-label="Board Vision activities">{[...activities, memoryTopic].map(item =>
    <a key={item.id} href={'#' + item.id} aria-current={item.id === current ? 'page' : undefined}>{item.title}</a>)}</nav>
}
