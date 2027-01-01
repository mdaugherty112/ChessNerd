import { useEffect, useMemo, useRef, useState } from 'react'
import type { Appearance } from '../appearance'
import { Chessboard } from '../components/board/Chessboard'
import { memoryTopic } from './activities'
import { BoardVisionNavigation } from './VisionPage'
import { MemoryEditor } from './MemoryEditor'
import { compareMemory, curatedCounts, memoryPosition, memoryPresets, type Layout, type MemoryComparison, type PositionSource } from './memory'
import { readVision, recordMemory, saveVision, type MemoryStats, type VisionProgress } from './progress'
import './memory.css'

type Orientation = 'White' | 'Black' | 'Random'
type Options = { source: PositionSource, count: number, seconds: number, untimed: boolean, orientation: Orientation, coordinates: boolean }
type Attempt = { options: Options, original: Layout, name?: string, flipped: boolean }
type Stage = 'setup' | 'memorize' | 'reconstruct' | 'compare'
const initialOptions: Options = { source: 'random', count: 4, seconds: 30, untimed: false, orientation: 'White', coordinates: true }
const keyFor = (options: Options) => [options.source, options.count, options.untimed ? 'untimed' : options.seconds,
  options.orientation, options.coordinates ? 'labels' : 'hidden'].join('/')
const secondsText = (ms: number) => (ms / 1000).toFixed(1) + 's'
const accuracyText = (accuracy: number) => Math.round(accuracy * 100) + '%'

function Statistics({ stats }: { stats?: MemoryStats }) {
  return <section className="memory-stats" aria-label="Position memory statistics">
    <h3>Personal results for these settings</h3>
    {!stats?.attempts ? <p>No completed reconstructions yet.</p> : <div className="memory-metrics">
      <div><strong>{stats.attempts}</strong><span>Attempts</span></div>
      <div><strong>{accuracyText(stats.totalAccuracy / stats.attempts)}</strong><span>Average accuracy</span></div>
      <div><strong>{accuracyText(stats.bestAccuracy)}</strong><span>Personal best</span></div>
      <div><strong>{secondsText(stats.bestMs)}</strong><span>Time at best accuracy</span></div>
      <div><strong>{secondsText(stats.totalMs / stats.attempts)}</strong><span>Average reconstruction time</span></div>
      <div><strong>{stats.perfect}</strong><span>Perfect reconstructions</span></div>
    </div>}
  </section>
}

export function PositionMemoryPage({ appearance }: { appearance: Appearance }) {
  const [options, setOptions] = useState(initialOptions)
  const [stage, setStage] = useState<Stage>('setup')
  const [attempt, setAttempt] = useState<Attempt>()
  const [placed, setPlaced] = useState<Layout>(new Map())
  const [remaining, setRemaining] = useState(0)
  const [result, setResult] = useState<MemoryComparison>()
  const [elapsed, setElapsed] = useState(0)
  const [progress, setProgress] = useState(readVision)
  const [notice, setNotice] = useState('')
  const deadline = useRef(0)
  const reconstructionStart = useRef(0)
  const submitted = useRef(false)
  const originalBoard = useMemo(() => attempt ? { kind: 'diagram' as const, pieces: attempt.original } : undefined, [attempt])
  const reconstructedBoard = useMemo(() => ({ kind: 'diagram' as const, pieces: placed }), [placed])
  const stats = progress.memory[keyFor(attempt?.options && stage !== 'setup' ? attempt.options : options)]
  const valid = Number.isInteger(options.count) && options.count >= 2 && options.count <= 32 &&
    (options.source === 'random' || curatedCounts.includes(options.count)) &&
    (options.untimed || (Number.isInteger(options.seconds) && options.seconds >= 1 && options.seconds <= 180))

  function persist(next: VisionProgress) {
    setProgress(next)
    setNotice(saveVision(next) ? '' : 'Progress is available for this session. Browser storage is unavailable.')
  }
  function configure(next: Partial<Options>) { setOptions(current => ({ ...current, ...next })) }
  function memorize(next: Attempt) {
    setAttempt(next); setPlaced(new Map()); setResult(undefined); setElapsed(0); submitted.current = false
    setRemaining(next.options.seconds); deadline.current = Date.now() + next.options.seconds * 1000
    setStage('memorize')
  }
  function fresh() {
    const settings = stage === 'compare' && attempt ? attempt.options : options
    const generated = memoryPosition(settings.source, settings.count, attempt?.original)
    memorize({ options: { ...settings }, original: generated.layout, name: generated.name,
      flipped: settings.orientation === 'Black' || (settings.orientation === 'Random' && Math.random() < .5) })
  }
  function reconstruct() {
    if (stage !== 'memorize') return
    setPlaced(new Map()); reconstructionStart.current = Date.now(); setStage('reconstruct')
  }
  useEffect(() => {
    if (stage !== 'memorize' || !attempt || attempt.options.untimed) return
    const update = () => {
      const seconds = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))
      setRemaining(seconds)
      if (!seconds) reconstruct()
    }
    const timer = window.setInterval(update, 100)
    update()
    return () => window.clearInterval(timer)
  }, [stage, attempt])
  function submit() {
    if (stage !== 'reconstruct' || !attempt || submitted.current) return
    submitted.current = true
    const compared = compareMemory(attempt.original, placed)
    const ms = Math.max(0, Date.now() - reconstructionStart.current)
    setResult(compared); setElapsed(ms); setStage('compare')
    persist(recordMemory(progress, keyFor(attempt.options), { ...compared, ms }))
  }
  return <article className="training-page memory-page">
    <h1>{memoryTopic.title}</h1>
    <p>Study a position, recall the locations and colors of its pieces, then reconstruct it without help.</p>
    {stage === 'setup' && <>
      <div className="panel training-question">
        <h2>Learn and practice</h2>
        <p>Start with a few pieces and plenty of time. As your memory improves, increase the number of pieces and shorten the memorization period. Untimed learning lets you hide the position whenever you are ready.</p>
        <div className="training-controls" role="group" aria-label="Difficulty presets">
          {memoryPresets.map(preset => <button key={preset.name} aria-pressed={!options.untimed && options.count === preset.count && options.seconds === preset.seconds}
            onClick={() => configure({ count: preset.count, seconds: preset.seconds, untimed: false })}>{preset.name}</button>)}
        </div>
        <div className="training-controls">
          <label>Position source <select aria-label="Position source" value={options.source} onChange={event => {
            const source = event.target.value as PositionSource
            configure({ source, count: source === 'curated' && !curatedCounts.includes(options.count) ? curatedCounts.reduce((a, b) =>
              Math.abs(a - options.count) <= Math.abs(b - options.count) ? a : b) : options.count })
          }}><option value="random">Random layout</option><option value="curated">Curated realistic position</option></select></label>
          <label>Piece count {options.source === 'curated' ? <select aria-label="Piece count" value={options.count}
            onChange={event => configure({ count: Number(event.target.value) })}>{curatedCounts.map(count => <option key={count}>{count}</option>)}</select> :
            <input aria-label="Piece count" type="number" min={2} max={32} value={options.count || ''} onChange={event => configure({ count: Number(event.target.value) })} />}</label>
          <label>Memorization seconds <input aria-label="Memorization seconds" type="number" min={1} max={180} disabled={options.untimed}
            value={options.seconds || ''} onChange={event => configure({ seconds: Number(event.target.value) })} /></label>
          <label>Orientation <select aria-label="Board orientation" value={options.orientation} onChange={event => configure({ orientation: event.target.value as Orientation })}>
            <option>White</option><option>Black</option><option>Random</option>
          </select></label>
        </div>
        <div className="training-controls">
          <label className="training-check"><input type="checkbox" checked={options.untimed} onChange={event => configure({ untimed: event.target.checked })} /> Untimed learning</label>
          <label className="training-check"><input type="checkbox" checked={options.coordinates} onChange={event => configure({ coordinates: event.target.checked })} /> Show coordinates</label>
        </div>
        <p>{options.source === 'random' ? 'Random layouts use normal material limits and valid square placement for memory training.' : 'Curated positions come from validated chess studies and opening lines.'}</p>
        <button className="action" disabled={!valid} onClick={fresh}>Start memorization</button>
      </div>
      <Statistics stats={stats} />
      <button onClick={() => { if (window.confirm('Reset position memory results for all reconstruction settings?')) persist({ ...progress, memory: {} }) }}>Reset position memory progress</button>
    </>}
    {stage !== 'setup' && <ol className="memory-stages" aria-label="Reconstruction stages">
      {(['Memorize', 'Hide', 'Reconstruct', 'Compare'] as const).map((name, index) => {
        const active = stage === 'memorize' ? 0 : stage === 'reconstruct' ? 2 : 3
        return <li key={name} aria-current={index === active ? 'step' : undefined} data-complete={index < active || undefined}>{name}</li>
      })}
    </ol>}
    {stage === 'memorize' && attempt && originalBoard && <section className="panel training-question">
      <h2>Memorize the position</h2>
      <div className="memory-stage-heading"><p>{attempt.options.count} pieces · {attempt.flipped ? 'Black' : 'White'} perspective</p>
        <p role="status">{attempt.options.untimed ? 'Take as much time as you need.' : remaining + ' seconds remaining'}</p></div>
      {!attempt.options.untimed && <progress aria-label="Memorization time remaining" max={attempt.options.seconds} value={remaining} />}
      <div className="memory-study-board"><Chessboard position={originalBoard} appearance={appearance} flipped={attempt.flipped}
        showCoordinates={attempt.options.coordinates} allowAnnotations={false} label="Position to memorize" /></div>
      <div className="training-controls"><button className="action" onClick={reconstruct}>Hide position and reconstruct</button>
        <button onClick={() => setStage('setup')}>Cancel session</button></div>
    </section>}
    {stage === 'reconstruct' && attempt && <section className="panel training-question">
      <h2>Reconstruct from memory</h2>
      <p>Place the {attempt.options.count} pieces as accurately as you can. The original position stays hidden until you submit.</p>
      <MemoryEditor layout={placed} onChange={setPlaced} appearance={appearance} flipped={attempt.flipped} coordinates={attempt.options.coordinates} />
      <div className="training-controls">
        <button className="action" onClick={submit}>Submit reconstruction</button>
        <button onClick={() => { if (window.confirm('Discard this reconstruction and return to setup?')) setStage('setup') }}>Cancel session</button>
      </div>
    </section>}
    {stage === 'compare' && attempt && result && originalBoard && <section className="panel training-question">
      <h2>Compare your reconstruction</h2>
      <p role="status">{accuracyText(result.accuracy)} accuracy · {result.correct} correct · {result.incorrect} incorrect or extra · {result.missing} empty required squares · {secondsText(elapsed)}</p>
      <div className="memory-legend" aria-label="Comparison legend">
        <span><i className="green" /> Correct piece and color</span>
        <span><i className="red" /> Wrong or extra piece</span>
        <span><i className="yellow" /> Missing expected piece</span>
      </div>
      <div className="memory-comparison">
        <section><h3>Your reconstruction</h3><Chessboard position={reconstructedBoard} appearance={appearance} flipped={attempt.flipped}
          showCoordinates={attempt.options.coordinates} assessment={result.reconstructed} allowAnnotations={false} label="Submitted reconstruction" /></section>
        <section><h3>Original position{attempt.name ? ' — ' + attempt.name : ''}</h3><Chessboard position={originalBoard} appearance={appearance}
          flipped={attempt.flipped} showCoordinates={attempt.options.coordinates} assessment={result.original} allowAnnotations={false} label="Original position" /></section>
      </div>
      <p>Accuracy is the number of exact matches divided by the number of squares occupied in either position. Reconstruction time starts when the original position is hidden.</p>
      <Statistics stats={stats} />
      <div className="training-controls">
        <button className="action" onClick={() => memorize(attempt)}>Retry same position</button>
        <button onClick={fresh}>Generate new position</button>
        <button onClick={() => setStage('setup')}>Change settings</button>
      </div>
    </section>}
    {notice && <p role="status">{notice}</p>}
    <BoardVisionNavigation current={memoryTopic.id} />
  </article>
}
