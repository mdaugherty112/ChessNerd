import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { squareAt, squareCoordinates } from '../../chess/coordinates'
import type { Square } from '../../chess/rules'
import type { ArrowColor, InstructionalArrow } from './InstructionalOverlay'

const colors: ArrowColor[] = ['green', 'red', 'yellow', 'blue']
type Marks = { arrows: InstructionalArrow[], highlights: Partial<Record<Square, ArrowColor>> }
const empty = (): Marks => ({ arrows: [], highlights: {} })

export function toggleMark(marks: Marks, from: Square, to: Square, color: ArrowColor): Marks {
  if (from === to) {
    const highlights = { ...marks.highlights }
    if (highlights[from] === color) delete highlights[from]
    else highlights[from] = color
    return { ...marks, highlights }
  }
  const existing = marks.arrows.find(a => a.from === from && a.to === to)
  const arrows = marks.arrows.filter(a => a !== existing)
  const a = squareCoordinates(from, false), b = squareCoordinates(to, false)
  const knight = Math.abs((a.row - b.row) * (a.column - b.column)) === 2
  if (existing?.color !== color) arrows.push({ from, to, color, shape: knight ? 'knight' : undefined })
  return { ...marks, arrows }
}

export function useManualAnnotations(position: object, scope: string, flipped: boolean, enabled: boolean) {
  const [marks, setMarks] = useState(empty)
  const [active, setActive] = useState(false)
  const [tool, setTool] = useState<'arrow' | 'square'>('arrow')
  const [color, setColor] = useState<ArrowColor>('green')
  const [origin, setOrigin] = useState<Square>()
  const gesture = useRef<{ id: number, from: Square } | null>(null)
  useEffect(() => { setMarks(empty()); setOrigin(undefined); gesture.current = null }, [position, scope, enabled])
  useEffect(() => { setOrigin(undefined); gesture.current = null }, [flipped])
  function toggle(from: Square, to: Square) {
    setMarks(current => toggleMark(current, from, to, color))
  }
  function select(square: Square) {
    if (tool === 'square') toggle(square, square)
    else if (!origin) setOrigin(square)
    else { if (origin !== square) toggle(origin, square); setOrigin(undefined) }
  }
  function begin(event: PointerEvent<HTMLButtonElement>, square: Square) {
    if (!enabled || event.button !== 2 || !event.isPrimary) return false
    event.preventDefault()
    gesture.current = { id: event.pointerId, from: square }
    event.currentTarget.setPointerCapture(event.pointerId)
    return true
  }
  function release(event: PointerEvent, board: HTMLDivElement | null) {
    const start = gesture.current
    if (!start || start.id !== event.pointerId || !board) return false
    gesture.current = null
    const rect = board.getBoundingClientRect()
    const to = squareAt(Math.floor((event.clientY - rect.top) * 8 / rect.height),
      Math.floor((event.clientX - rect.left) * 8 / rect.width), flipped)
    if (to) toggle(start.from, to)
    return true
  }
  function exit() { setActive(false); setOrigin(undefined); gesture.current = null }
  return { ...marks, active: enabled && active, tool, color, origin, begin, release, select, exit,
    cancel: () => { gesture.current = null },
    setActive: () => { setActive(value => !value); setOrigin(undefined) },
    setTool: (value: 'arrow' | 'square') => { setTool(value); setOrigin(undefined) },
    setColor, clear: () => { setMarks(empty()); setOrigin(undefined) } }
}

export function ManualAnnotationControls({ controller: c }: { controller: ReturnType<typeof useManualAnnotations> }) {
  return <div className="annotation-controls" role="group" aria-label="Manual annotations">
    <button aria-pressed={c.active} onClick={c.setActive}>Annotate</button>
    <label>Color <select aria-label="Annotation color" value={c.color} onChange={e => c.setColor(e.target.value as ArrowColor)}>
      {colors.map(color => <option key={color} value={color}>{color}</option>)}
    </select></label>
    {c.active && <><button aria-pressed={c.tool === 'arrow'} onClick={() => c.setTool('arrow')}>Arrow</button>
      <button aria-pressed={c.tool === 'square'} onClick={() => c.setTool('square')}>Square</button>
      <span role="status">{c.tool === 'square' ? 'Select a square' : c.origin ? 'Choose arrow destination' : 'Choose arrow start'}</span></>}
    <button disabled={!c.arrows.length && !Object.keys(c.highlights).length} onClick={c.clear}>Clear annotations</button>
  </div>
}
