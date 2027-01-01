import { Chess } from 'chess.js'
import type { Session } from './session'

// Study sessions remain playable for instructional purposes. These facts describe
// the current recorded position, not adjudication of a competitive game.
export function outcomeFacts(session: Session) {
  const chess = new Chess(session.position.fen)
  const key = (fen: string) => new Chess(fen).fen().split(' ').slice(0, 4).join(' ')
  const current = key(session.position.fen)
  const history = [session.startingFen, ...session.moves.slice(0, session.cursor).map(move => move.after)]
  const repetitions = history.filter(fen => key(fen) === current).length
  const halfmoves = Number(session.position.fen.split(' ')[4])
  return {
    checkmate: chess.isCheckmate(), stalemate: chess.isStalemate(),
    insufficientMaterial: chess.isInsufficientMaterial(), repetitions, halfmoves,
    threefold: repetitions >= 3, fivefold: repetitions >= 5,
    fiftyMove: halfmoves >= 100, seventyFiveMove: halfmoves >= 150 && !chess.isCheckmate(),
  }
}
