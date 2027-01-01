import { Chess } from 'chess.js'
import { expect, test } from 'vitest'
import { glossary, glossaryById, findTerms } from './data'
import { play, start } from '../chess/session'

test('glossary includes all 50 terms, has stable links and supports aliases', () => {
  expect(glossary).toHaveLength(50)
  expect(glossaryById.size).toBe(50)
  expect(findTerms('centre control').map(term => term.id)).toContain('center-control')
  expect(findTerms('half-open').map(term => term.id)).toContain('semi-open-file')
  expect(findTerms('', 'Fundamental Tactics')).toHaveLength(9)
  for (const term of glossary) {
    expect(term.demos.length).toBeGreaterThan(0)
    for (const id of term.related) expect(glossaryById.has(id)).toBe(true)
  }
})
for (const term of glossary) test(term.name + ' demonstrations contain legal positions and moves', () => {
  for (const demonstration of term.demos) {
    const chess = new Chess(demonstration.fen)
    const prior = chess.turn() === 'w' ? 'b' : 'w'
    const king = chess.board().flat().find(piece => piece?.color === prior && piece.type === 'k')!
    expect(chess.isAttacked(king.square, chess.turn()), demonstration.fen).toBe(false)
    let session = start(demonstration.fen)
    for (const uci of demonstration.moves) {
      expect(session.position.legal.some(move => move.uci === uci), uci + ' in ' + session.position.fen).toBe(true)
      session = play(session, uci)
    }
  }
})
