import { Chess, DEFAULT_POSITION, validateFen, type Piece, type Square } from 'chess.js'

export { DEFAULT_POSITION as startingPosition }
export type { Piece, Square }

export function positionFromFen(fen: string) {
  const validation = validateFen(fen)
  if (!validation.ok) throw new Error(validation.error)
  const chess = new Chess(fen)
  const pieces = new Map<Square, Piece>()
  for (const piece of chess.board().flat()) {
    if (piece) pieces.set(piece.square, piece)
  }
  const turn = chess.turn()
  const legal = chess.moves({ verbose: true }).map(move => ({
    from: move.from,
    to: move.to,
    promotion: move.promotion,
    capture: move.isCapture() || move.isEnPassant(),
    uci: move.lan,
    san: move.san,
    color: move.color,
    number: chess.moveNumber(),
    after: move.after,
  }))
  const check = chess.isCheck()
  const status = legal.length === 0
    ? (check ? 'Checkmate' : 'Stalemate')
    : (turn === 'w' ? 'White' : 'Black') + ' to move' + (check ? ' · Check' : '')
  return { fen, pieces, turn, legal, check, status }
}

export type Position = ReturnType<typeof positionFromFen>
export type Move = Position['legal'][number]
