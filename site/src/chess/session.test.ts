import { expect, test } from 'vitest'
import { startingPosition } from './rules'
import { play, seek, start } from './session'

const initial = start(startingPosition)

test('invalid positions, backwards moves, blocked pawns and exposed kings', () => {
  expect(() => start('invalid')).toThrow()
  expect(() => start('8/8/8/8/8/8/8/8 w - - 0 1')).toThrow()
  const pinned = start('4r2k/8/8/8/8/8/4R3/4K3 w - - 0 1')
  expect(play(pinned, 'e2d2')).toBe(pinned)
  const blocked = start('4k3/8/8/8/8/4p3/4P3/4K3 w - - 0 1')
  for (const move of ['e2e3', 'e2e4', 'e2d3']) expect(play(blocked, move)).toBe(blocked)
  const advanced = ['e2e4','d7d5'].reduce(play, initial)
  expect(play(advanced, 'e4e3')).toBe(advanced)
  expect(play(advanced, 'e4d5').moves[2].san).toBe('exd5')
})

test('castling moves both pieces and cannot pass through check', () => {
  const castles = start('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1')
  expect(play(castles, 'e1g1').position.pieces.get('f1')?.type).toBe('r')
  expect(play(castles, 'e1c1').moves[0].san).toBe('O-O-O')
  const attacked = start('4kr2/8/8/8/8/8/8/4K2R w K - 0 1')
  expect(play(attacked, 'e1g1')).toBe(attacked)
})

test('en passant survives playback and expires after one reply', () => {
  const line = ['e2e4','a7a6','e4e5','d7d5','g1f3','a6a5'].reduce(play, initial)
  expect(play(line, 'e5d6')).toBe(line)
  const capture = play(seek(line, 4), 'e5d6')
  expect(capture.position.pieces.has('d5')).toBe(false)
  expect(capture.moves.at(-1)).toMatchObject({ capture: true, san: 'exd6' })
})

test('promotion requires an explicit piece and preserves FEN move numbering', () => {
  const black = start('7k/8/8/8/8/8/p7/7K b - - 0 31')
  expect(play(black, 'a2a1')).toBe(black)
  for (const piece of ['q', 'r', 'b', 'n']) {
    const promoted = play(black, 'a2a1' + piece)
    expect(promoted.position.pieces.get('a1')).toMatchObject({ type: piece, color: 'b' })
    expect(promoted.moves[0].number).toBe(31)
  }
  expect(play(black, 'a2a1q').moves[0].san).toBe('a1=Q+')
})

test('mate ends the line, seeking preserves it and a deviation replaces only the future', () => {
  const mate = ['f2f3','e7e5','g2g4','d8h4'].reduce(play, initial)
  expect(mate.moves[3].san).toBe('Qh4#')
  expect(mate.position.status).toBe('Checkmate')
  expect(mate.position.legal).toHaveLength(0)
  const back = seek(mate, 1)
  expect(play(back, 'e7e5').moves).toEqual(mate.moves)
  expect(play(back, 'd7d5').moves.map(move => move.san)).toEqual(['f3','d5'])
  expect(seek(back, 4).position.fen).toBe(mate.position.fen)
  expect(seek(mate, 0).position.fen).toBe(startingPosition)
})
