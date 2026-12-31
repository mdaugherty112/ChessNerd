import { positionFromFen, type Move, type Position } from './rules'

export interface Session {
  startingFen: string
  moves: readonly Move[]
  cursor: number
  position: Position
}

export function start(startingFen: string): Session {
  return { startingFen, moves: [], cursor: 0, position: positionFromFen(startingFen) }
}

// The cursor counts half-moves. Zero always denotes the original FEN.
export function seek(session: Session, cursor: number): Session {
  if (!Number.isInteger(cursor) || cursor < 0 || cursor > session.moves.length) return session
  const fen = cursor === 0 ? session.startingFen : session.moves[cursor - 1].after
  return { ...session, cursor, position: positionFromFen(fen) }
}

export function play(session: Session, uci: string): Session {
  const move = session.position.legal.find(candidate => candidate.uci === uci)
  if (!move) return session
  const { moves, cursor } = session
  if (moves[cursor]?.uci === uci) return seek(session, cursor + 1)
  return {
    ...session,
    moves: [...moves.slice(0, cursor), move],
    cursor: cursor + 1,
    position: positionFromFen(move.after),
  }
}
