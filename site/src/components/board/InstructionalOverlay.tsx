import type { Square } from '../../chess/rules'
import type { AnnotationAppearance } from '../../appearance'

type Color = 'green' | 'red'
export type InstructionalArrow = { from: Square, to: Square, color: Color, shape?: 'knight' }
export type Annotations = {
  squares?: Partial<Record<Square, Color>>
  arrows?: InstructionalArrow[]
}

// The viewBox uses 100 units per square, independent of the rendered board size.
function center(square: Square, flipped: boolean): [number, number] {
  const x = 'abcdefgh'.indexOf(square[0]) * 100 + 50
  const y = (8 - Number(square[1])) * 100 + 50
  return flipped ? [800 - x, 800 - y] : [x, y]
}

type Point = [number, number]

// The longer leg comes first. These are teaching guides for a direct jump.
export function knightBend(from: Point, to: Point): Point | undefined {
  const dx = Math.abs(to[0] - from[0])
  const dy = Math.abs(to[1] - from[1])
  if (dx === 200 && dy === 100) return [to[0], from[1]]
  if (dx === 100 && dy === 200) return [from[0], to[1]]
  return undefined
}

function AngularArrow({ from, bend, to, color }: {
  from: Point
  bend: Point
  to: Point
  color: Color
}) {
  const first: Point = [Math.sign(bend[0] - from[0]), Math.sign(bend[1] - from[1])]
  const last: Point = [Math.sign(to[0] - bend[0]), Math.sign(to[1] - bend[1])]
  const start: Point = [from[0] + first[0] * 25, from[1] + first[1] * 25]
  const tip: Point = [to[0] - last[0] * 21, to[1] - last[1] * 21]
  const base: Point = [tip[0] - last[0] * 28, tip[1] - last[1] * 28]
  const shaft = `M${start.join(' ')} L${bend.join(' ')} L${base.join(' ')}`
  const angle = Math.atan2(last[1], last[0]) * 180 / Math.PI
  return <g className={color} data-shape="angular" data-bend={bend.join(',')}>
    <path d={shaft} fill="none" stroke="#fff" strokeWidth={18} />
    <path d={shaft} fill="none" stroke="currentColor" strokeWidth={14} />
    <path transform={`translate(${tip.join(' ')}) rotate(${angle})`} d="M-28 -18 L0 0 L-28 18Z" />
  </g>
}

export function InstructionalOverlay({ arrows, flipped, knightArrows = 'angular' }: {
  arrows: InstructionalArrow[]
  flipped: boolean
  knightArrows?: AnnotationAppearance['knightArrows']
}) {
  return <svg className="board-layer arrows" viewBox="0 0 800 800" role="img"
    aria-label={arrows.map(a => a.color + ' arrow from ' + a.from + ' to ' + a.to).join(', ')}>
    {arrows.map(({ from, to, color, shape }) => {
      if (from === to) return null
      const origin = center(from, flipped)
      const destination = center(to, flipped)
      const bend = shape === 'knight' && knightArrows === 'angular' ? knightBend(origin, destination) : undefined
      const key = from + to + color
      if (bend) return <AngularArrow key={key} from={origin} bend={bend} to={destination} color={color} />
      const [x, y] = origin
      const [endX, endY] = destination
      const angle = Math.atan2(endY - y, endX - x) * 180 / Math.PI
      // Leave room at both ends for the pieces, even on a one-square move.
      const tip = Math.hypot(endX - x, endY - y) - 21
      const base = tip - 28
      return <path key={key} className={color} data-shape="straight" transform={`translate(${x} ${y}) rotate(${angle})`}
        d={`M25 -7 H${base} V-18 L${tip} 0 L${base} 18 V7 H25 Z`} />
    })}
  </svg>
}
