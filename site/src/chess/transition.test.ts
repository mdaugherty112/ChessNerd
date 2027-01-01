import { assert, expect, test } from 'vitest'
import { positionFromFen, startingPosition } from './rules'
import { moveTransition } from './transition'
import { squareAt, squareCoordinates } from './coordinates'
import { play, start } from './session'

function positions(fen: string, uci: string) {
  const before = start(fen)
  const after = play(before, uci)
  assert(after !== before, 'Test move must be legal')
  return [before.position, after.position] as const
}

test('ordinary moves connect the validated positions in either direction', () => {
  const [before, after] = positions(startingPosition, 'e2e4')
  expect(moveTransition(before, after)).toMatchObject({
    movements: [{ from: 'e2', to: 'e4', before: { type: 'p' }, after: { type: 'p' } }],
  })
  expect(moveTransition(after, before)).toMatchObject({ movements: [{ from: 'e4', to: 'e2' }] })
  expect(moveTransition(before, before)).toBeUndefined()
  const unrelated = positionFromFen(after.legal.find(move => move.uci === 'd7d5')!.after)
  expect(moveTransition(before, unrelated)).toBeUndefined()
})

test('capture and en passant fade or restore the actual removed square', () => {
  for (const [fen, uci, square] of [
    ['7k/8/8/3p4/4P3/8/8/K7 w - - 0 1', 'e4d5', 'd5'],
    ['7k/8/8/3pP3/8/8/8/K7 w - d6 0 1', 'e5d6', 'd5'],
  ]) {
    const [before, after] = positions(fen, uci)
    const forward = moveTransition(before, after)!
    expect(forward.captured).toMatchObject({ square, piece: { type: 'p', color: 'b' } })
    expect(moveTransition(after, before)?.restored).toEqual(forward.captured)
  }
})

test('each castling direction moves both the king and rook and reverses them', () => {
  for (const [fen, uci, rookFrom, rookTo] of [
    ['r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'e1g1', 'h1', 'f1'],
    ['r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'e1c1', 'a1', 'd1'],
    ['r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1', 'e8g8', 'h8', 'f8'],
    ['r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1', 'e8c8', 'a8', 'd8'],
  ]) {
    const [before, after] = positions(fen, uci)
    const forward = moveTransition(before, after)!
    expect(forward.movements).toMatchObject([
      { from: uci.slice(0, 2), to: uci.slice(2), before: { type: 'k' } },
      { from: rookFrom, to: rookTo, before: { type: 'r' } },
    ])
    expect(moveTransition(after, before)?.movements).toMatchObject([
      { from: uci.slice(2), to: uci.slice(0, 2) }, { from: rookTo, to: rookFrom },
    ])
  }
})

test('capture promotion preserves the old and new artwork, including underpromotion', () => {
  const [before, after] = positions('r6k/1P6/8/8/8/8/8/7K w - - 0 1', 'b7a8n')
  expect(moveTransition(before, after)).toMatchObject({
    movements: [{ from: 'b7', to: 'a8', before: { type: 'p' }, after: { type: 'n' } }],
    captured: { square: 'a8', piece: { type: 'r', color: 'b' } },
  })
  expect(moveTransition(after, before)).toMatchObject({
    movements: [{ from: 'a8', to: 'b7', before: { type: 'n' }, after: { type: 'p' } }],
    restored: { square: 'a8', piece: { type: 'r' } },
  })
})

test('square-relative transforms have exact inverse coordinates at any orientation', () => {
  for (const flipped of [false, true]) {
    for (let row = 0; row < 8; row++) {
      for (let column = 0; column < 8; column++) {
        const square = squareAt(row, column, flipped)!
        expect(squareCoordinates(square, flipped)).toEqual({ row, column })
      }
    }
  }
})
