import { Chess } from 'chess.js'
import { assert, expect, test } from 'vitest'
import { pieces } from '../library'
import { positionFromFen, type Move, type Square } from '../chess/rules'
import type { Annotations } from '../components/board/InstructionalOverlay'
import { pieceLessons } from './fundamentals'
import { advance, attempt, begin, jump, learnView, nextExercise, previous, practiceView } from './lesson'

// The side that just moved cannot be in check. All new positions omit special moves.
function validatePosition(fen: string) {
  const chess = new Chess(fen)
  const previousColor = chess.turn() === 'w' ? 'b' : 'w'
  const king = chess.board().flat().find(piece => piece?.type === 'k' && piece.color === previousColor)
  assert(king)
  expect(chess.isAttacked(king.square, chess.turn())).toBe(false)
  expect(chess.getCastlingRights('w')).toEqual({ k: false, q: false })
  expect(chess.getCastlingRights('b')).toEqual({ k: false, q: false })
  return positionFromFen(fen)
}

function validateMarks(fen: string, annotations?: Annotations) {
  const position = validatePosition(fen)
  const chess = new Chess(fen)
  const greenOrigins = annotations?.arrows?.filter(arrow => arrow.color === 'green').map(arrow => arrow.from) ?? []
  for (const [square, color] of Object.entries(annotations?.squares ?? {})) {
    if (color === 'green') {
      expect(position.legal.some(move => move.to === square && greenOrigins.includes(move.from)),
        'Reachable highlighted square ' + square + ' in ' + fen).toBe(true)
    }
  }
  for (const { from, to, color } of annotations?.arrows ?? []) {
    const piece = position.pieces.get(from)
    assert(piece, 'Every arrow starts on a piece')
    expect(annotations?.squares?.[to]).toBe(color)
    if (piece.color === position.turn) {
      expect(position.legal.some(move => move.from === from && move.to === to &&
        (color !== 'red' || move.capture)), from + ' to ' + to + ' in ' + fen).toBe(true)
    } else {
      expect(color).toBe('red')
      expect(chess.attackers(to, piece.color)).toContain(from)
    }
  }
}

// Independent objective checks keep accepted answer lists complete.
const rank = (square: string) => Number(square[1])
const file = (square: string) => 'abcdefgh'.indexOf(square[0])
const dx = (move: Move) => file(move.to) - file(move.from)
const dy = (move: Move) => rank(move.to) - rank(move.from)
const objectives: Record<string, ((move: Move) => boolean)[]> = {
  knight: [
    m => m.from === 'e5' && Math.abs(dx(m)) === 2 && dy(m) === 1,
    m => m.from === 'g1' && rank(m.to) === 3,
    m => m.from === 'd5' && m.capture,
    m => m.from === 'b8' && rank(m.to) === 6,
    m => m.from === 'a1',
  ],
  bishop: [
    m => m.from === 'f3' && dy(m) === 1 && Math.abs(dx(m)) === 1,
    m => m.from === 'b2' && dx(m) === 3 && dy(m) === 3,
    m => m.from === 'e3' && dx(m) > 0 && dy(m) > 0,
    m => m.from === 'c4' && m.capture,
    m => m.from === 'f5' && dy(m) === -2,
  ],
  rook: [
    m => m.from === 'e3' && Math.abs(dx(m)) === 2 && dy(m) === 0,
    m => m.from === 'f5' && dx(m) === 0 && dy(m) === -3,
    m => m.from === 'c3' && (m.to === 'c4' || m.to === 'd3'),
    m => m.from === 'e4' && m.capture,
    m => m.from === 'g5' && m.capture && dx(m) === 0,
  ],
  queen: [
    m => m.from === 'd5' && Math.abs(dx(m)) === 2 && dy(m) === 0,
    m => m.from === 'f3' && Math.abs(dx(m)) === 1 && dy(m) === 1,
    m => m.from === 'c4' && (m.to === 'c5' || m.to === 'd5'),
    m => m.from === 'f4' && m.capture,
    m => m.from === 'b5' && m.capture && dx(m) === 0,
  ],
  king: [
    m => m.from === 'd5' && rank(m.to) === 6,
    m => m.from === 'd4' && m.capture,
    m => m.from === 'd5' && rank(m.to) === 6,
    m => m.from === 'e4' && dy(m) === 0,
    m => m.from === 'e5' && dy(m) === 0,
  ],
}

const restrictions: Record<string, { exercise: number, uci: string }[]> = {
  knight: [{ exercise: 1, uci: 'g1g3' }, { exercise: 3, uci: 'b8d7' }],
  bishop: [{ exercise: 0, uci: 'f3f4' }, { exercise: 2, uci: 'e3h6' }],
  rook: [{ exercise: 0, uci: 'e3g5' }, { exercise: 2, uci: 'c3c6' }, { exercise: 4, uci: 'g5g2' }],
  queen: [{ exercise: 1, uci: 'f3h4' }, { exercise: 2, uci: 'c4f7' }, { exercise: 4, uci: 'b5b2' }],
  king: [{ exercise: 0, uci: 'd5d7' }, { exercise: 2, uci: 'd5c6' }, { exercise: 3, uci: 'e4f4' },
    { exercise: 4, uci: 'e5e4' }],
}

test('every movement topic has an interactive lesson with the correct title', () => {
  expect(Object.keys(pieceLessons).sort()).toEqual(pieces.map(piece => piece.id).sort())
  for (const piece of pieces) expect(pieceLessons[piece.id]?.title).toBe(piece.title)
})

test('introductory diagrams contain only the subject and show its complete geometric movement', () => {
  const expected = {
    knight: { type: 'n', ends: ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5'], count: 8 },
    bishop: { type: 'b', ends: ['a1', 'a7', 'g1', 'h8'], count: 13 },
    rook: { type: 'r', ends: ['a4', 'd1', 'd8', 'h4'], count: 14 },
    queen: { type: 'q', ends: ['a1', 'a4', 'a7', 'd1', 'd8', 'g1', 'h4', 'h8'], count: 27 },
    king: { type: 'k', ends: ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'], count: 8 },
    pawn: { type: 'p', ends: ['d3', 'e4', 'f3'], count: 4 },
  }
  for (const [id, { type, ends, count }] of Object.entries(expected)) {
    const lesson = pieceLessons[id]!
    const state = begin(lesson, 'learn')
    assert(state.mode === 'learn')
    const frame = learnView(lesson, state).frame!
    const origin = id === 'pawn' ? 'e2' : 'd4'
    expect([...frame.diagram!.pieces]).toEqual([[origin, { type, color: 'w' }]])
    const arrows = frame.annotations!.arrows!
    expect(arrows.map(arrow => arrow.to).sort()).toEqual(ends)
    expect(arrows.every(arrow => arrow.from === origin)).toBe(true)
    expect(Object.keys(frame.annotations!.squares!)).toHaveLength(count)
    if (id === 'pawn') {
      expect(frame.annotations!.squares).toEqual({ e3: 'green', e4: 'green', d3: 'red', f3: 'red' })
      expect(arrows.map(arrow => arrow.color)).toEqual(['green', 'red', 'red'])
    } else {
      expect(Object.values(frame.annotations!.squares!).every(color => color === 'green')).toBe(true)
      // Independently derive the complete square pattern by coordinate differences.
      const fromFile = file(origin)
      const fromRank = rank(origin)
      const destinations = [...'abcdefgh'].flatMap(f => [...'12345678'].map(r => f + r as Square)).filter(square => {
        const x = Math.abs(file(square) - fromFile)
        const y = Math.abs(rank(square) - fromRank)
        if (x + y === 0) return false
        if (id === 'knight') return x * y === 2
        if (id === 'king') return Math.max(x, y) === 1
        if (id === 'bishop') return x === y
        if (id === 'rook') return x === 0 || y === 0
        return x === y || x === 0 || y === 0
      })
      expect(Object.keys(frame.annotations!.squares!).sort()).toEqual(destinations.sort())
    }
    expect(attempt(lesson, state, state.session.position.legal[0].uci)).toBe(state)
    const next = advance(lesson, state)
    expect(next.session).toBe(state.session)
    expect(learnView(lesson, next).frame?.diagram).toBeUndefined()
    expect(previous(lesson, next)).toEqual(state)
    expect(begin(lesson, 'practice').session.position.legal.length).toBeGreaterThan(0)
  }
  expect(() => positionFromFen('8/8/8/8/3N4/8/8/8 w - - 0 1')).toThrow()
})

for (const [id, objectiveChecks] of Object.entries(objectives)) {
  const lesson = pieceLessons[id]!
  assert('sections' in lesson)

  test(lesson.title + ' demonstrations, marks and every practice answer are valid', () => {
    expect(lesson.sections).toHaveLength(4)
    expect(lesson.exercises).toHaveLength(5)
    for (const section of lesson.sections) {
      let position = validatePosition(section.startingFen)
      for (const step of section.steps) {
        for (const frame of step.explanations) {
          if (!frame.diagram) validateMarks(position.fen, frame.annotations)
        }
        const move = position.legal.find(move => move.uci === step.uci)
        assert(move, section.title + ': ' + step.uci)
        position = validatePosition(move.after)
      }
    }
    for (const [index, exercise] of lesson.exercises.entries()) {
      expect(lesson.sections.map(s => s.startingFen)).not.toContain(exercise.startingFen)
      const position = validatePosition(exercise.startingFen)
      const expected = position.legal.filter(objectiveChecks[index]).map(m => m.uci).sort()
      expect([...exercise.acceptedMoves].sort()).toEqual(expected)
      expect(expected.length).toBeGreaterThan(0)
      validateMarks(position.fen, exercise.annotations)
    }
  })

  test(lesson.title + ' Learn progresses across sections and restores history on Previous Step', () => {
    const initial = begin(lesson, 'learn')
    assert(initial.mode === 'learn')
    let state = initial
    for (const [index, section] of lesson.sections.entries()) {
      expect(state.section).toBe(index)
      expect(state.session.moves).toHaveLength(0)
      expect(state.session.position.fen).toBe(section.startingFen)
      for (const step of section.steps) {
        for (let frame = 1; frame < step.explanations.length; frame++) {
          const next = advance(lesson, state)
          expect(next.session).toBe(state.session)
          expect(previous(lesson, next)).toEqual(state)
          state = next
        }
        state = advance(lesson, state)
        expect(state.session.moves.at(-1)?.uci).toBe(step.uci)
      }
      expect(learnView(lesson, state)).toMatchObject({ sectionComplete: true, progress: index + 1, total: 4 })
      expect(learnView(lesson, jump(state, 0)).frame?.annotations).toEqual(section.steps[0].explanations[0].annotations)
      if (index < lesson.sections.length - 1) {
        const finished = state
        state = advance(lesson, state)
        expect(previous(lesson, state)).toEqual(finished)
      }
    }
    expect(learnView(lesson, state).complete).toBe(true)
    expect(advance(lesson, state)).toBe(state)
    expect(begin(lesson, 'learn')).toEqual(initial)
  })

  test(lesson.title + ' Practice validates retries, all valid answers and independent exercise progress', () => {
    const initial = begin(lesson, 'practice')
    assert(initial.mode === 'practice')
    let state = initial
    for (const [index, exercise] of lesson.exercises.entries()) {
      expect(state.session.position.fen).toBe(exercise.startingFen)
      expect(state.session.moves).toHaveLength(0)
      expect(practiceView(lesson, state)).toMatchObject({ progress: index, total: 5, solved: false })
      expect(nextExercise(lesson, state)).toBe(state)
      const illegal = attempt(lesson, { ...state, hint: true }, 'a1a1')
      expect(illegal).toMatchObject({ feedback: 'illegal', hint: true })
      expect(illegal.session).toBe(state.session)
      for (const restriction of restrictions[id].filter(item => item.exercise === index)) {
        const rejected = attempt(lesson, illegal, restriction.uci)
        expect(rejected).toMatchObject({ feedback: 'illegal', hint: true })
        expect(rejected.session).toBe(state.session)
      }
      const other = state.session.position.legal.find(move => !exercise.acceptedMoves.includes(move.uci))
      if (other) {
        const rejected = attempt(lesson, illegal, other.uci)
        expect(rejected).toMatchObject({ feedback: 'unexpected', hint: true })
        expect(rejected.session).toBe(state.session)
      }
      for (const answer of exercise.acceptedMoves) {
        const solved = attempt(lesson, illegal, answer)
        assert(solved.mode === 'practice')
        expect(solved.session.moves[0].uci).toBe(answer)
        validatePosition(solved.session.position.fen)
        expect(solved).toMatchObject({ feedback: 'correct', hint: false })
        expect(practiceView(lesson, solved)).toMatchObject({ solved: true, progress: index + 1 })
        expect(attempt(lesson, solved, solved.session.position.legal[0]?.uci ?? 'a1a1')).toBe(solved)
        state = solved
      }
      state = nextExercise(lesson, state)
    }
    expect(practiceView(lesson, state).complete).toBe(true)
    expect(begin(lesson, 'practice')).toEqual(initial)
  })
}
