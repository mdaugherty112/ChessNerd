import type { Square } from '../../chess/rules'

type Color = 'green' | 'red'
export type Annotations = {
  squares?: Partial<Record<Square, Color>>
  arrows?: { from: Square, to: Square, color: Color }[]
}

// The viewBox uses 100 units per square, independent of the rendered board size.
function center(square: Square, flipped: boolean) {
  const x = 'abcdefgh'.indexOf(square[0]) * 100 + 50
  const y = (8 - Number(square[1])) * 100 + 50
  return flipped ? [800 - x, 800 - y] : [x, y]
}

export function InstructionalOverlay({ arrows, flipped }: {
  arrows: NonNullable<Annotations['arrows']>
  flipped: boolean
}) {
  return <svg className="board-layer arrows" viewBox="0 0 800 800" role="img"
    aria-label={arrows.map(a => a.color + ' arrow from ' + a.from + ' to ' + a.to).join(', ')}>
    {arrows.map(({ from, to, color }) => {
      if (from === to) return null
      const [x, y] = center(from, flipped)
      const [endX, endY] = center(to, flipped)
      const angle = Math.atan2(endY - y, endX - x) * 180 / Math.PI
      // Leave room at both ends for the pieces, even on a one-square move.
      const tip = Math.hypot(endX - x, endY - y) - 21
      const base = tip - 28
      return <path key={from + to} className={color} transform={`translate(${x} ${y}) rotate(${angle})`}
        d={`M25 -7 H${base} V-18 L${tip} 0 L${base} 18 V7 H25 Z`} />
    })}
  </svg>
}
