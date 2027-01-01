import type { Piece, Square } from './rules'

// A geometric teaching layout has no FEN, side to move or legal move list.
export type InstructionalDiagram = {
  kind: 'diagram'
  pieces: ReadonlyMap<Square, Piece>
  movement?: { from: Square, to: Square }
}
