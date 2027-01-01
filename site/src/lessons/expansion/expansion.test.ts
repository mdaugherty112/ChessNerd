import { Chess } from 'chess.js'
import { assert, expect, test } from 'vitest'
import { lessons } from './index'
import { classifications } from './evaluation'
import { positionFromFen, startingPosition } from '../../chess/rules'
import { play, start } from '../../chess/session'
import { outcomeFacts } from '../../chess/outcomes'
import { answerQuestion, attempt, begin, nextExercise, practiceView, retryExercise } from '../lesson'
import { courses } from '../../courses'

function validate(fen: string) {
  const chess = new Chess(fen)
  const prior = chess.turn() === 'w' ? 'b' : 'w'
  const king = chess.board().flat().find(piece => piece?.type === 'k' && piece.color === prior)
  assert(king)
  expect(chess.isAttacked(king.square, chess.turn()), fen).toBe(false)
  return start(fen)
}
function line(fen: string, moves: string[]) {
  let session = validate(fen)
  for (const uci of moves) {
    expect(session.position.legal.some(move => move.uci === uci), fen + ' ' + uci).toBe(true)
    session = play(session, uci)
  }
  return session
}
for (const course of courses.slice(1)) {
  for (const topic of course.lessons.filter(lesson => !lesson.learnOnly)) {
    test(topic.title + ' authored demonstrations and exercises are legal and complete', () => {
      const lesson = lessons[topic.id]!
      assert('sections' in lesson)
      for (const section of lesson.sections) line(section.startingFen, section.steps.map(step => step.uci))
      let state = begin(lesson, 'practice')
      assert(state.mode === 'practice')
      for (const [index, exercise] of lesson.exercises.entries()) {
        validate(exercise.startingFen)
        for (const uci of exercise.acceptedMoves) line(exercise.startingFen, [uci])
        if (exercise.question) {
          expect(exercise.question.choices).toContain(exercise.question.answer)
          state = answerQuestion(lesson, state, exercise.question.answer) as typeof state
        } else {
          expect(exercise.acceptedMoves.length).toBeGreaterThan(0)
          state = attempt(lesson, state, exercise.acceptedMoves[0]) as typeof state
        }
        expect(practiceView(lesson, state).progress).toBe(index + 1)
        const retried = retryExercise(lesson, state)
        expect(practiceView(lesson, retried).progress).toBe(index + 1)
        state = nextExercise(lesson, state)
      }
      expect(practiceView(lesson, state).complete).toBe(true)
    })
  }
}
for (const classification of classifications) {
  test(classification.title + ' curated examples and alternatives are legal', () => {
    expect(classification.examples.length).toBeGreaterThanOrEqual(2)
    for (const example of classification.examples) {
      line(example.fen, example.line)
      if (example.alternative) line(example.fen, example.alternative.line)
    }
  })
}

test('castling rights, obstruction, king safety and attacked rook use the legal moves', () => {
  const lesson = lessons.castling!
  assert('sections' in lesson)
  const legal = lesson.sections.map(section => positionFromFen(section.startingFen).legal.map(move => move.uci))
  for (const index of [3,4,5,6]) expect(legal[index]).not.toContain('e1g1')
  expect(legal[0]).toContain('e1g1')
  expect(legal[1]).toContain('e1c1')
  expect(legal[7]).toContain('e1g1')
  const rights = lesson.sections[2]
  const afterRook = line(rights.startingFen, rights.steps.slice(0, 4).map(step => step.uci))
  expect(afterRook.position.legal.map(move => move.uci)).not.toContain('e1g1')
  expect(afterRook.position.legal.map(move => move.uci)).toContain('e1c1')
  const afterKing = line(rights.startingFen, rights.steps.map(step => step.uci))
  expect(afterKing.position.fen.split(' ')[2]).toBe('-')
})
test('en passant expires and pinned capture is forbidden', () => {
  const lesson = lessons['en-passant']!
  assert('sections' in lesson)
  expect(positionFromFen(lesson.exercises[0].startingFen).legal.map(move => move.uci)).toContain('e5d6')
  for (const index of [2,3]) expect(positionFromFen(lesson.exercises[index].startingFen).legal.map(move => move.uci)).not.toContain('e5d6')
  const expiry = lesson.sections[2]
  const after = line(expiry.startingFen, expiry.steps.slice(0, 3).map(step => step.uci))
  expect(after.position.legal.map(move => move.uci)).not.toContain('e5d6')
})
test('recognizes the four promotion choices and distinguishes stalemate from mate', () => {
  const lesson = lessons.promotion!
  assert('sections' in lesson)
  const options = positionFromFen(lesson.sections[0].startingFen).legal.filter(move => move.from === 'a7')
  expect(options.map(move => move.promotion).sort()).toEqual(['b','n','q','r'])
  const stalemate = line('8/k1P5/2K5/8/8/8/8/8 w - - 0 1', ['c7c8q'])
  expect(outcomeFacts(stalemate).stalemate).toBe(true)
  expect(outcomeFacts(line(stalemate.startingFen, ['c7c8r'])).stalemate).toBe(false)
  expect(outcomeFacts(line('7k/8/5KQ1/8/8/8/8/8 w - - 0 1', ['g6g7'])).checkmate).toBe(true)
})
test('draw facts distinguish history and thresholds without terminating study moves', () => {
  const cycle = ['g1f3','g8f6','f3g1','f6g8']
  expect(outcomeFacts(line(startingPosition, [...cycle,...cycle]))).toMatchObject({ repetitions: 3, threefold: true, fivefold: false })
  expect(outcomeFacts(line(startingPosition, Array(4).fill(cycle).flat()))).toMatchObject({ repetitions: 5, fivefold: true })
  expect(outcomeFacts(start('7k/8/8/8/8/8/8/R6K w - - 100 80'))).toMatchObject({ fiftyMove: true, seventyFiveMove: false })
  expect(outcomeFacts(start('7k/8/8/8/8/8/8/R6K w - - 150 80'))).toMatchObject({ fiftyMove: true, seventyFiveMove: true })
  expect(outcomeFacts(start('7k/6Q1/5K2/8/8/8/8/8 b - - 150 80'))).toMatchObject({ checkmate: true, seventyFiveMove: false })
  expect(outcomeFacts(start('7k/8/8/8/8/8/8/7K w - - 0 1')).insufficientMaterial).toBe(true)
})

test('curated forced mate has exactly one reply and actually ends in mate', () => {
  const example = classifications[0].examples[0]
  const first = line(example.fen, [example.line[0]])
  expect(first.position.legal.map(move => move.uci)).toEqual(['f8g8'])
  expect(outcomeFacts(line(example.fen, example.line)).checkmate).toBe(true)
})

test('Tricky examples illustrate conditional traps with a playable safer reply', () => {
  const tricky = classifications.find(classification => classification.id === 'tricky')!
  expect(classifications).toHaveLength(11)
  expect(tricky.examples).toHaveLength(3)
  expect(tricky.definition).toContain('!?')
  const [pawn, queen, rook] = tricky.examples
  for (const example of tricky.examples) {
    expect(example.alternative?.saferReply).toBe(true)
    expect(example.alternative?.line[0]).toBe(example.line[0])
    expect(example.alternative?.line[1]).not.toBe(example.line[1])
    expect(line(example.fen, example.alternative!.line).position.legal.length).toBeGreaterThan(0)
  }
  const fork = line(pawn.fen, pawn.line)
  expect(fork.moves.at(-1)?.san).toBe('Nxd5+')
  expect(fork.position.pieces.get('d5')).toMatchObject({ type: 'n', color: 'w' })
  expect([...fork.position.pieces.values()].some(piece => piece.type === 'q')).toBe(false)
  expect(line(queen.fen, queen.line).position.status).toBe('Checkmate')
  const forced = line(rook.fen, rook.line.slice(0, 3))
  expect(forced.position.legal.map(move => move.uci)).toEqual(['b7b8'])
  expect(line(rook.fen, rook.line).position.status).toBe('Checkmate')
})
