import type { CSSProperties } from 'react'
import type { Piece, Square } from '../../chess/rules'
import type { AnnotationAppearance } from '../../appearance'

export type SquareMark = 'green' | 'red' | 'yellow' | 'occupied'
export type ArrowColor = 'green' | 'red' | 'blue' | 'yellow'
export type InstructionalArrow = { from: Square, to: Square, color: ArrowColor, shape?: 'knight', offset?: number }
export type Annotations = {
  squares?: Partial<Record<Square, SquareMark>>
  squareLabels?: Partial<Record<Square, string>>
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

type Branch = { arrow: InstructionalArrow, side: -1 | 1, tip: number }
type KnightGroup = { origin: Point, bend: Point, angle: number, branches: Branch[] }

// Trace the outside of the entire stem and its branches as one closed shape.
// This produces one outline, including both arrowheads, at the T or L junction.
function AngularArrows({ group, decorative }: { group: KnightGroup, decorative: boolean }) {
  const { origin, bend, angle, branches } = group
  const negative = branches.find(branch => branch.side === -1)
  const positive = branches.find(branch => branch.side === 1)
  function head(branch: Branch) {
    const tip = branch.side * branch.tip
    const base = branch.side * (branch.tip - 28)
    return `V${base} H${200 + branch.side * 18} L200 ${tip} L${200 - branch.side * 18} ${base} H${200 - branch.side * 7}`
  }
  const outline = [
    'M25 -7 H193',
    negative ? head(negative) : 'H207',
    positive ? head(positive) + ' V7' : 'V7',
    'H25 Z',
  ].join(' ')
  const color = branches[0].arrow.color
  return <g className={color} data-shape={decorative ? undefined : 'angular'} data-bend={decorative ? undefined : bend.join(',')}
    data-destinations={decorative ? undefined : branches.map(branch => branch.arrow.to).join(' ')}
    transform={`translate(${origin.join(' ')}) rotate(${angle})`}>
    <path d={outline} />
    {branches.filter(branch => branch.arrow.color !== color).map(branch => {
      // When a stem leads to both a move and a capture, keep a single outline
      // and color the divergent branch independently.
      const edge = branch.side * 7
      const start = 200 + branch.side * 7
      return <path key={branch.arrow.to} className={branch.arrow.color} fill="currentColor" stroke="none"
        d={`M${start} ${edge} ${head(branch)} V${edge} Z`} />
    })}
  </g>
}

export function InstructionalOverlay({ arrows, flipped, pieces, knightArrows = 'angular', phase, style, manual = false }: {
  arrows: InstructionalArrow[]
  flipped: boolean
  pieces: ReadonlyMap<Square, Piece>
  knightArrows?: AnnotationAppearance['knightArrows']
  phase?: 'enter' | 'exit'
  style?: CSSProperties
  manual?: boolean
}) {
  const groups = new Map<string, KnightGroup>()
  const straight: InstructionalArrow[] = []
  for (const arrow of arrows) {
    if (arrow.from === arrow.to) continue
    const origin = center(arrow.from, flipped)
    const destination = center(arrow.to, flipped)
    const bend = arrow.shape === 'knight' && knightArrows === 'angular' ? knightBend(origin, destination) : undefined
    if (!bend) {
      straight.push(arrow)
      continue
    }
    const dx = (bend[0] - origin[0]) / 200
    const dy = (bend[1] - origin[1]) / 200
    const side = dx * (destination[1] - bend[1]) - dy * (destination[0] - bend[0]) > 0 ? 1 : -1
    const key = arrow.from + ':' + bend.join(',')
    const group = groups.get(key) ?? { origin, bend, angle: Math.atan2(dy, dx) * 180 / Math.PI, branches: [] }
    if (!group.branches.some(branch => branch.side === side)) {
      group.branches.push({ arrow, side, tip: pieces.has(arrow.to) ? 60 : 79 })
    }
    groups.set(key, group)
  }

  const decorative = phase === 'exit'
  return <svg className={'board-layer ' + (manual ? 'manual-arrows ' : 'instructional-arrows ') + (decorative ? 'departing-arrows' : phase === 'enter' ? 'arrows teaching-enter' : 'arrows')}
    viewBox="0 0 800 800" role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined} style={style}
    aria-label={decorative ? undefined : arrows.map(a => a.color + ' arrow from ' + a.from + ' to ' + a.to).join(', ')}>
    {Array.from(groups, ([key, group]) => <AngularArrows key={key} group={group} decorative={decorative} />)}
    {straight.map(({ from, to, color, offset = 0 }) => {
      const [x, y] = center(from, flipped)
      const [endX, endY] = center(to, flipped)
      const dx = endX - x
      const dy = endY - y
      const distance = Math.hypot(dx, dy)
      const angle = Math.atan2(dy, dx) * 180 / Math.PI
      // Positive offsets point down for horizontal tracks (right for vertical
      // tracks), independent of move direction or board orientation. Clamp the
      // centerline so the 18-unit arrowhead stays inside an edge square.
      const side = dx < 0 || (dx === 0 && dy > 0) ? -1 : 1
      const shift = Math.max(-28, Math.min(28, offset)) * side
      const offsetX = x - dy / distance * shift
      const offsetY = y + dx / distance * shift
      // Stop before occupied destinations to keep the arrowhead clear of artwork.
      const tip = Math.hypot(endX - x, endY - y) - (pieces.has(to) ? 40 : 21)
      const base = tip - 28
      return <path key={from + to + color + offset} className={color} data-shape={decorative ? undefined : 'straight'} data-offset={decorative ? undefined : offset} transform={`translate(${offsetX} ${offsetY}) rotate(${angle})`}
        d={`M25 -7 H${base} V-18 L${tip} 0 L${base} 18 V7 H25 Z`} />
    })}
  </svg>
}
