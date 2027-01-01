import { expect, test } from 'vitest'
import { kingSafetyAnnotations } from './kingSafety'
import { positionFromFen } from './rules'
import { play, start } from './session'
import { checkmate, stalemate, check } from '../lessons/expansion/outcomes'

function final(section: typeof checkmate.sections[number]) {
  return section.steps.reduce((session, step) => play(session, step.uci), start(section.startingFen)).position
}
test('all six distinct mating patterns and every mate exercise actually end in mate', () => {
  expect(checkmate.sections).toHaveLength(6)
  for (const section of checkmate.sections) {
    const position = final(section)
    expect(position.status, section.title).toBe('Checkmate')
    expect(position.legal).toHaveLength(0)
    expect(position.check).toBe(true)
    expect(Object.values(kingSafetyAnnotations(position).squares!)).not.toContain('green')
    expect(kingSafetyAnnotations(position).arrows!.length).toBeGreaterThan(0)
  }
  for (const exercise of checkmate.exercises) {
    expect(checkmate.sections.map(section => section.startingFen)).not.toContain(exercise.startingFen)
    for (const move of exercise.acceptedMoves) expect(play(start(exercise.startingFen), move).position.status).toBe('Checkmate')
  }
})
test('king safety tests attacks revealed by vacating the king’s square', () => {
  const position = positionFromFen('k3r3/8/8/8/8/8/4K3/8 w - - 0 1')
  const safety = kingSafetyAnnotations(position)
  expect(safety.squares).toMatchObject({ e1: 'red', e3: 'red', d1: 'green', f1: 'green' })
  expect(safety.arrows).toContainEqual({ from: 'e8', to: 'e2', color: 'red' })
})
test('friendly occupancy is distinct and no king escape alone does not imply mate', () => {
  const position = positionFromFen('R5k1/4bppp/8/8/8/8/8/7K b - - 1 1')
  const safety = kingSafetyAnnotations(position)
  expect(position.check).toBe(true)
  expect(position.legal.map(move => move.uci)).toContain('e7f8')
  expect(position.status).not.toBe('Checkmate')
  expect(safety.squares).toMatchObject({ f8: 'red', h8: 'red', f7: 'occupied', g7: 'occupied', h7: 'occupied' })
  expect(Object.values(safety.squares!)).not.toContain('green')
})
test('promotion and queen comparisons distinguish stalemate, mate and legal king escapes', () => {
  const [queen, rook, quietQueen, checkingQueen] = stalemate.sections.map(final)
  expect(queen.status).toBe('Stalemate')
  expect(queen.check).toBe(false)
  expect(Object.values(kingSafetyAnnotations(queen).squares!)).not.toContain('green')
  expect(rook.status).not.toBe('Stalemate')
  expect(rook.legal.map(move => move.to)).toContain('a6')
  expect(kingSafetyAnnotations(rook).squares).toMatchObject({ a6: 'green' })
  expect(quietQueen.status).toBe('Stalemate')
  expect(checkingQueen.status).toBe('Checkmate')
  expect(quietQueen.check).toBe(false)
  expect(checkingQueen.check).toBe(true)
})
test('green squares match legal neighboring king moves for each check example', () => {
  for (const section of check.sections) {
    const position = positionFromFen(section.startingFen)
    const king = [...position.pieces].find(([, piece]) => piece.type === 'k' && piece.color === position.turn)![0]
    const legal = position.legal.filter(move => move.from === king).map(move => move.to)
    const green = Object.entries(kingSafetyAnnotations(position).squares!).filter(([, color]) => color === 'green').map(([square]) => square)
    expect(green.sort()).toEqual(legal.sort())
  }
})

test('all four castling variants relocate both pieces in a single legal move', async () => {
  const { moveTransition } = await import('./transition')
  const { castling } = await import('../lessons/expansion/special')
  for (const index of [0, 1, 8, 9]) {
    const section = castling.sections[index]
    const initial = start(section.startingFen)
    const moved = play(initial, section.steps[0].uci)
    expect(moved.cursor).toBe(1)
    const transition = moveTransition(initial.position, moved.position)!
    expect(transition.movements.map(move => move.before.type)).toEqual(['k', 'r'])
    expect(moveTransition(moved.position, initial.position)!.movements).toHaveLength(2)
  }
})
