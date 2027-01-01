import { assert, expect, test } from 'vitest'
import { pawn } from './fundamentals/pawn'
import { knight } from './fundamentals/knight'
import { advance, attempt, begin, jump, learnView, nextExercise, previous, practiceView, resetBoard,
  retryExercise, type Lesson } from './lesson'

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

test('board reset preserves session progress and retry clears the exercise without double-counting it', () => {
  const initial = begin(knight, 'practice')
  assert(initial.mode === 'practice')
  const hinted = { ...initial, hint: true, feedback: 'unexpected' as const }
  const reset = resetBoard(knight, hinted)
  assert(reset.mode === 'practice')
  expect(reset.session.position.fen).toBe(knight.exercises[0].startingFen)
  expect(reset).toMatchObject({ hint: true, feedback: undefined, completedExercises: [] })

  const solved = attempt(knight, initial, 'e5c6')
  assert(solved.mode === 'practice')
  expect(solved.completedExercises).toEqual([0])
  const retried = retryExercise(knight, { ...solved, hint: true })
  expect(retried.session.position.fen).toBe(knight.exercises[0].startingFen)
  expect(retried).toMatchObject({ hint: false, feedback: undefined, completedExercises: [0] })
  expect(practiceView(knight, retried)).toMatchObject({ progress: 1, solved: false, complete: false })

  const solvedAgain = attempt(knight, retried, 'e5g6')
  assert(solvedAgain.mode === 'practice')
  expect(solvedAgain.completedExercises).toEqual([0])
  const next = nextExercise(knight, solvedAgain)
  expect(next.exercise).toBe(1)
  expect(next.completedExercises).toEqual([0])
  expect(practiceView(knight, next).progress).toBe(1)
  expect(begin(knight, 'practice')).toMatchObject({ mode: 'practice', exercise: 0, completedExercises: [] })
})

test('a successful final move completes the continuous Pawn practice exactly once', () => {
  let state = begin(pawn, 'practice')
  assert(state.mode === 'practice')
  for (const move of ['e2e4', 'd7d5', 'e4d5']) {
    state = attempt(pawn, state, move)
    assert(state.mode === 'practice')
  }
  expect(state.completedExercises).toEqual([0, 1, 2])
  expect(practiceView(pawn, state)).toMatchObject({ complete: true, progress: 3, total: 3 })
  expect(attempt(pawn, state, 'g8f6')).toBe(state)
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
