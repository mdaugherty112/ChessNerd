import { useEffect, useMemo, useState } from 'react'
import type { Appearance } from '../appearance'
import type { Piece, Square } from '../chess/rules'
import { Chessboard } from '../components/board/Chessboard'
import { useAnimationDuration } from '../useAnimationDuration'
import { arrows } from '../glossary/data'
import { knightDistances, shortestKnightRoutes, singlePiece, squares } from './geometry'

export function RoutePlayback({ route, piece, appearance, flipped = false }: {
  route: Square[], piece: Piece['type'], appearance: Appearance, flipped?: boolean
}) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const duration = useAnimationDuration(appearance.animation)
  const position = useMemo(() => ({ ...singlePiece(route[index], piece),
    movement: index ? { from: route[index - 1], to: route[index] } : undefined }), [index, route, piece])
  useEffect(() => {
    if (!playing) return
    if (index >= route.length - 1) { setPlaying(false); return }
    const timer = window.setTimeout(() => setIndex(value => value + 1), Math.max(500, duration + 200))
    return () => window.clearTimeout(timer)
  }, [index, playing, route.length, duration])
  return <div className="route-playback">
    <Chessboard position={position} flipped={flipped} appearance={appearance} instructional={arrows(route.slice(1, index + 1).map((to, i) => route[i] + to).join(' '))}
      motionScope="geometric-route" label="Route playback board" />
    <div className="training-controls">
      <button onClick={() => { setIndex(0); setPlaying(true) }}>Play route</button>
      <button disabled={index === 0} onClick={() => { setPlaying(false); setIndex(value => value - 1) }}>Previous step</button>
      <button disabled={index === route.length - 1} onClick={() => { setPlaying(false); setIndex(value => value + 1) }}>Next step</button>
    </div>
    <p role="status">Step {index} of {route.length - 1} · {route[index]}</p>
  </div>
}

export function KnightPathfinder({ appearance }: { appearance: Appearance }) {
  const [from, setFrom] = useState<Square>('a1')
  const [to, setTo] = useState<Square>('d4')
  const [selection, setSelection] = useState<'from' | 'to'>('from')
  const [routeIndex, setRouteIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [layer, setLayer] = useState(1)
  const routes = useMemo(() => shortestKnightRoutes(from, to), [from, to])
  const distances = useMemo(() => knightDistances(from), [from])
  const board = useMemo(() => singlePiece(from, 'n'), [from])
  const route = routes[routeIndex] ?? routes[0]
  const marks = { squares: Object.fromEntries([...distances].filter(([, d]) => d === layer).map(([square]) => [square, 'green' as const])) }
  function setSquare(value: Square, field: 'from' | 'to') {
    if (field === 'from') setFrom(value)
    else setTo(value)
    setRouteIndex(0)
  }
  return <section className="panel training-question">
    <h2>Interactive Knight Pathfinder</h2>
    <p>Explore geometric knight jumps on an empty board. Real chess moves also depend on occupancy, whose turn it is and king safety.</p>
    <div className="training-controls">
      <label>Starting square <select aria-label="Starting square" value={from} onChange={e => setSquare(e.target.value as Square, 'from')}>{squares.map(square => <option key={square}>{square}</option>)}</select></label>
      <label>Destination square <select aria-label="Destination square" value={to} onChange={e => setSquare(e.target.value as Square, 'to')}>{squares.map(square => <option key={square}>{square}</option>)}</select></label>
      <button aria-pressed={selection === 'from'} onClick={() => setSelection('from')}>Choose start</button>
      <button aria-pressed={selection === 'to'} onClick={() => setSelection('to')}>Choose destination</button>
      <button onClick={() => setFlipped(value => !value)}>Flip board</button>
    </div>
    <div className="workspace">
      <div>
        <Chessboard appearance={appearance} position={board} flipped={flipped} onSquareSelect={square => {
          setSquare(square, selection); setSelection(selection === 'from' ? 'to' : 'from')
        }} selectedSquares={[to]} instructional={marks} label="Knight pathfinder selection board" />
        <div className="training-controls">{[1,2,3].map(value => <button key={value} aria-pressed={layer === value} onClick={() => setLayer(value)}>{value}-move squares</button>)}</div>
        <p>Minimum {distances.get(to)} moves. Each knight move changes square color.</p>
        <p>{route.join(' → ')}</p>
        <p>{routes.length === 8 ? 'At least 8' : routes.length} shortest route{routes.length !== 1 ? 's' : ''} shown.</p>
        {routes.length > 1 && <label>Alternative route <select value={routeIndex} onChange={e => setRouteIndex(Number(e.target.value))}>
          {routes.map((value, i) => <option value={i} key={value.join()}>{i + 1}. {value.join(' → ')}</option>)}</select></label>}
      </div>
      <RoutePlayback key={route.join()} route={route} piece="n" appearance={appearance} flipped={flipped} />
    </div>
  </section>
}
