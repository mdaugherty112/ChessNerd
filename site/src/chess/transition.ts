import type { Move, Piece, Position, Square } from './rules'

export type PieceMovement = { from: Square, to: Square, before: Piece, after: Piece }
type SquarePiece = { square: Square, piece: Piece }

export type MoveTransition = {
  movements: PieceMovement[]
  captured?: SquarePiece
  restored?: SquarePiece
}

// Use the already validated move and the two authoritative positions. This never
// infers a move by matching interchangeable piece silhouettes.
function forwardTransition(before: Position, after: Position, move: Move): MoveTransition {
  const movement = (from: Square, to: Square): PieceMovement => ({
    from, to, before: before.pieces.get(from)!, after: after.pieces.get(to)!,
  })
  const primary = movement(move.from, move.to)
  const movements = [primary]
  if (primary.before.type === 'k' && Math.abs(move.from.charCodeAt(0) - move.to.charCodeAt(0)) === 2) {
    const rank = move.from[1]
    const kingSide = move.to[0] === 'g'
    movements.push(movement((kingSide ? 'h' + rank : 'a' + rank) as Square,
      (kingSide ? 'f' + rank : 'd' + rank) as Square))
  }

  let captured: SquarePiece | undefined
  if (move.capture) {
    // En passant removes the pawn on the destination file and original rank.
    const square = before.pieces.has(move.to) ? move.to : (move.to[0] + move.from[1]) as Square
    const piece = before.pieces.get(square)
    if (piece) captured = { square, piece }
  }
  return { movements, captured }
}

// Adjacent forward/backward positions have a known legal move connecting them.
// Unrelated layouts and multi-ply seeks have no single move to animate.
export function moveTransition(before: Position, after: Position): MoveTransition | undefined {
  const forward = before.legal.find(move => move.after === after.fen)
  if (forward) return forwardTransition(before, after, forward)
  const backward = after.legal.find(move => move.after === before.fen)
  if (backward) {
    const transition = forwardTransition(after, before, backward)
    return {
      movements: transition.movements.map(({ from, to, before, after }) => ({
        from: to, to: from, before: after, after: before,
      })),
      restored: transition.captured,
    }
  }
}
