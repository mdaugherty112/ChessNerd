import { assert, expect, test } from 'vitest'
import { pawn } from './fundamentals/pawn'
import { advance, attempt, begin, jump, learnView, previous, type Lesson } from './lesson'

test('two explanations share the d5 position and the capture clears both', () => {
  const initial = begin(pawn, 'learn')
  assert(initial.mode === 'learn')
  const playable = advance(pawn, initial)
  const threat = advance(pawn, advance(pawn, playable))
  const capture = advance(pawn, threat)
  expect(capture.session).toBe(threat.session)
  const { moves, position } = threat.session
  expect(moves.map(m => m.san)).toEqual(['e4', 'd5'])
  expect(position.turn).toBe('w')
  expect(position.pieces.get('d5')).toMatchObject({ type: 'p', color: 'b' })
  expect(position.pieces.get('e4')).toMatchObject({ type: 'p', color: 'w' })
  expect(position.legal).toContainEqual(expect.objectContaining({ uci: 'e4d5', capture: true }))
  expect(previous(pawn, capture)).toEqual(threat)
  const end = advance(pawn, capture)
  expect(end.session.moves.at(-1)?.san).toBe('exd5')
  expect(learnView(pawn, end).frame?.annotations).toBeUndefined()
  expect(previous(pawn, end).explanation).toBe(1)
  expect(jump(end, 2).explanation).toBe(0)
  expect(advance(pawn, end)).toBe(end)
})

test('Practice checks legality and objective before changing the position', () => {
  const initial = begin(pawn, 'practice')
  assert(initial.mode === 'practice')
  const illegal = attempt(pawn, { ...initial, hint: true }, 'e2e5')
  expect(illegal).toMatchObject({ feedback: 'illegal', hint: true })
  const alternative = attempt(pawn, illegal, 'e2e3')
  expect(alternative).toMatchObject({ feedback: 'unexpected', hint: true })
  expect(alternative.session).toBe(initial.session)
  const correct = attempt(pawn, alternative, 'e2e4')
  expect(correct).toMatchObject({ feedback: 'correct', hint: false })
  const end = attempt(pawn, attempt(pawn, correct, 'd7d5'), 'e4d5')
  expect(end.session.moves.map(m => m.san)).toEqual(['e4', 'd5', 'exd5'])
  expect(attempt(pawn, end, 'g8f6')).toBe(end)
  expect(begin(pawn, 'practice')).toEqual(initial)
})

test('a lesson can start on Black’s turn and require a specific promotion', () => {
  const lesson: Lesson = {
    title: 'Promotion',
    startingFen: '7k/8/8/8/8/8/p7/7K b - - 0 31',
    steps: [{
      uci: 'a2a1n', objective: 'Underpromote to a knight.', hint: 'Choose the knight.',
      explanations: [{ title: 'Underpromotion', text: 'A pawn may become a knight.' }],
    }],
    conclusion: 'The pawn is now a knight.',
  }
  const state = begin(lesson, 'practice')
  expect(attempt(lesson, state, 'a2a1')).toMatchObject({ feedback: 'illegal' })
  expect(attempt(lesson, state, 'a2a1q')).toMatchObject({ feedback: 'unexpected' })
  expect(attempt(lesson, state, 'a2a1n').session.position.pieces.get('a1')?.type).toBe('n')
})
