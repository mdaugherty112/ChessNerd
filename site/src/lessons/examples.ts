import type { Exercise, TeachingSection } from './lesson'
import type { Annotations } from '../components/board/InstructionalOverlay'
import { positionFromFen, type Move, type Position, type Square } from '../chess/rules'

// Only explicit, legal demonstration moves receive movement geometry.
export function moveMarks(position: Position, move: Move, color: 'green' | 'red' = 'green'): Annotations {
  const piece = position.pieces.get(move.from)
  if (piece?.type === 'k' && Math.abs(move.from.charCodeAt(0) - move.to.charCodeAt(0)) === 2) {
    const rank = move.from[1]
    const kingside = move.to[0] === 'g'
    return { arrows: [
      { from: move.from, to: move.to, color: 'green', offset: -22 },
      { from: ((kingside ? 'h' : 'a') + rank) as Square, to: ((kingside ? 'f' : 'd') + rank) as Square, color: 'blue', offset: 22 },
    ] }
  }
  return { squares: { [move.to]: color }, arrows: [{ from: move.from, to: move.to, color, shape: piece?.type === 'n' ? 'knight' : undefined }] }
}

export function authoredMoveMarks(fen: string, uci: string): Annotations {
  const position = positionFromFen(fen)
  const move = position.legal.find(candidate => candidate.uci === uci)
  return move ? moveMarks(position, move, move.capture ? 'red' : 'green') : {}
}

// Authored UCI lines use the same validated session as existing lessons.
export function marks(from: Square, to: Square, color: 'green' | 'red' = 'green'): Annotations {
  return { squares: { [to]: color }, arrows: [{ from, to, color }] }
}

export function section(title: string, startingFen: string, uci: string, text: string, conclusion: string,
  annotations?: Annotations): TeachingSection {
  const position = positionFromFen(startingFen)
  const move = position.legal.find(candidate => candidate.uci === uci)
  const geometry = move && moveMarks(position, move)
  if (geometry?.arrows?.some(arrow => arrow.offset)) {
    annotations = { ...annotations, arrows: [...(annotations?.arrows ?? []), ...geometry.arrows] }
  } else if (geometry?.arrows?.[0].shape === 'knight') {
    annotations = { ...annotations, arrows: [...(annotations?.arrows?.filter(arrow => arrow.from !== move!.from || arrow.to !== move!.to) ?? []), ...geometry.arrows] }
  }
  return { title, startingFen, steps: [{ uci, explanations: [{ title, text, annotations }] }], conclusion }
}

export function exercise(startingFen: string, objective: string, acceptedMoves: string[], hint: string, success: string): Exercise {
  return { startingFen, objective, acceptedMoves, hint, success, annotations: acceptedMoves.length === 1 ? authoredMoveMarks(startingFen, acceptedMoves[0]) : undefined }
}

export function question(startingFen: string, objective: string, choices: string[], answer: string, success: string): Exercise {
  return { startingFen, objective, acceptedMoves: [], question: { choices, answer }, hint: success, success }
}
