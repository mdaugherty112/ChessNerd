import { Chess } from 'chess.js'
import { squareAt, squareCoordinates } from './coordinates'
import type { Position, Square } from './rules'
import type { Annotations, InstructionalArrow } from '../components/board/InstructionalOverlay'

// King escape geometry is assessed for the side to move. The legal move list
// already accounts for king safety, captures and all other legal responses.
// For unsafe steps, test attacks with the king relocated so its old square
// cannot incorrectly shield a sliding attack.
export function kingSafetyAnnotations(position: Position): Annotations {
  const king = [...position.pieces].find(([, piece]) => piece.color === position.turn && piece.type === 'k')?.[0]
  if (!king) return {}
  const opponent = position.turn === 'w' ? 'b' : 'w'
  const chess = new Chess(position.fen)
  const squares: NonNullable<Annotations['squares']> = {}
  const squareLabels: NonNullable<Annotations['squareLabels']> = {}
  const arrows: InstructionalArrow[] = []
  // Show actual checking pieces first, then at most one representative arrow
  // per opponent controlling the surrounding unavailable squares.
  const shown = new Set<Square>()
  function indicate(from: Square, to: Square) {
    if (shown.has(from)) return
    shown.add(from)
    arrows.push({ from, to, color: 'red' })
  }
  if (position.check) for (const attacker of chess.attackers(king, opponent)) indicate(attacker, king)
  const { row, column } = squareCoordinates(king, false)
  const legal = new Set(position.legal.filter(move => move.from === king).map(move => move.to))
  for (let y = -1; y <= 1; y++) {
    for (let x = -1; x <= 1; x++) {
      if (!x && !y) continue
      const target = squareAt(row + y, column + x, false)
      if (!target) continue
      if (position.pieces.get(target)?.color === position.turn) {
        squares[target] = 'occupied'
        squareLabels[target] = 'unavailable: friendly piece'
      } else if (legal.has(target)) {
        squares[target] = 'green'
        squareLabels[target] = 'legal king escape'
      } else {
        const relocated = new Chess(position.fen)
        relocated.remove(king)
        relocated.remove(target)
        relocated.put({ type: 'k', color: position.turn }, target)
        const attackers = relocated.attackers(target, opponent)
        if (attackers.length) {
          squares[target] = 'red'
          squareLabels[target] = 'attacked king destination'
          for (const attacker of attackers) indicate(attacker, target)
        }
      }
    }
  }
  return { squares, squareLabels, arrows }
}

// Give the derived king-safety marks priority on neighboring squares while
// retaining explicitly authored instructional arrows for the move.
export function withKingSafety(position: Position, authored?: Annotations): Annotations {
  const safety = kingSafetyAnnotations(position)
  const arrows = new Map<string, InstructionalArrow>()
  for (const arrow of [...(authored?.arrows ?? []), ...(safety.arrows ?? [])]) {
    const key = [arrow.from, arrow.to, arrow.color, arrow.offset].join(':')
    if (!arrows.has(key)) arrows.set(key, arrow)
  }
  return { squares: { ...authored?.squares, ...safety.squares }, squareLabels: safety.squareLabels, arrows: [...arrows.values()] }
}
