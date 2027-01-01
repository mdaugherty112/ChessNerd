import { Chess } from 'chess.js'
import { expect, test } from 'vitest'
import { lessons } from '../expansion'
import { begin, advance, learnView, selectSection, type SectionLesson } from '../lesson'
import type { Square } from '../../chess/rules'
import { play, start } from '../../chess/session'
const ids = ['fork','pin','skewer','double-attack','discovered-attack','discovered-check','double-check','battery','connected-rooks','bishop-pair']
for (const id of ids) {
  const lesson = lessons[id] as SectionLesson | undefined
  if (!lesson) continue
  test(id + ' demonstrations and exercises validate against legal positions', () => {
    expect(lesson.sections.length).toBeGreaterThanOrEqual(3)
    expect(lesson.exercises.length).toBeGreaterThanOrEqual(3)
    const learnFens = new Set(lesson.sections.map(section => section.startingFen))
    for (const section of lesson.sections) {
      expect(section.steps.length).toBeGreaterThan(0)
      let session = start(section.startingFen)
      const chess = new Chess(section.startingFen)
      const priorKing = chess.board().flat().find(piece => piece?.type === 'k' && piece.color !== chess.turn())!
      expect(chess.isAttacked(priorKing.square, chess.turn()), section.title + ' initial FEN ' + section.startingFen).toBe(false)
      for (const step of section.steps) {
        expect(session.position.legal.some(move => move.uci === step.uci), section.title + ' ' + step.uci + ' ' + session.position.fen).toBe(true)
        session = play(session, step.uci)
      }
      for (const arrow of section.conclusionAnnotations?.arrows ?? []) {
        if (arrow.color !== 'red' || !session.position.pieces.get(arrow.from)) continue
        const result = new Chess(session.position.fen)
        expect(result.attackers(arrow.to, session.position.pieces.get(arrow.from)!.color), section.title + ' ' + arrow.from + arrow.to).toContain(arrow.from)
      }
    }
    for (const exercise of lesson.exercises) {
      expect(learnFens.has(exercise.startingFen), exercise.objective).toBe(false)
      const chess = new Chess(exercise.startingFen)
      const priorKing = chess.board().flat().find(piece => piece?.type === 'k' && piece.color !== chess.turn())!
      expect(chess.isAttacked(priorKing.square, chess.turn()), exercise.objective).toBe(false)
    }
  })
}
test('direct navigation cannot award completion for skipped sections', () => {
  const lesson = lessons.fork as SectionLesson
  let state = begin(lesson, 'learn')
  if (state.mode !== 'learn') throw new Error('Expected Learn')
  state = selectSection(lesson, state, lesson.sections.length - 1)
  while (!learnView(lesson, state).sectionComplete) state = advance(lesson, state)
  expect(learnView(lesson, state)).toMatchObject({ progress: 1, complete: false })
  for (let i = 0; i < 100 && !learnView(lesson, state).complete; i++) state = advance(lesson, state)
  expect(learnView(lesson, state)).toMatchObject({ progress: lesson.sections.length, complete: true })
})

type Threat = [from: Square, target: Square]
const expected: Record<string, Threat[]> = {
  'fork/1': [['f6','e8'],['f6','h7']],
  'fork/2': [['d5','c6'],['d5','e6']],
  'fork/3': [['d4','c5'],['d4','e5']],
  'pin/0': [['e1','e7']],
  'pin/3': [['b6','c7']],
  'skewer/1': [['d1','d5']],
  'skewer/2': [['e5','f6']],
  'skewer/3': [['c2','c5']],
  'double-attack/1': [['d1','d7'],['c6','a7']],
  'double-attack/2': [['d3','c4'],['d3','e4']],
  'discovered-attack/0': [['c1','c7']],
  'discovered-attack/2': [['a1','a7']],
  'discovered-check/0': [['d1','d8']],
  'discovered-check/1': [['c1','c8']],
  'battery/0': [['c1','e3']],
  'battery/1': [['b1','b2']],
  'battery/3': [['a1','a3']],
  'bishop-pair/1': [['e5','g7']],
}
for (const [key, threats] of Object.entries(expected)) test(key + ' accepted moves produce the described tactic', () => {
  const [id, index] = key.split('/')
  const exercise = (lessons[id] as SectionLesson).exercises[Number(index)]
  for (const uci of exercise.acceptedMoves) {
    const session = play(start(exercise.startingFen), uci)
    const chess = new Chess(session.position.fen)
    for (const [from, target] of threats) {
      const piece = session.position.pieces.get(from)!
      expect(chess.attackers(target, piece.color), key + ' ' + uci + ' ' + target).toContain(from)
    }
    if (id === 'pin') {
      const target = threats[0][1]
      expect(session.position.legal.filter(move => move.from === target)).toHaveLength(0)
    }
    if (id === 'skewer' || id === 'discovered-check') expect(chess.isCheck()).toBe(true)
  }
})
test('every double-check example and application has two attackers and only king replies', () => {
  const lesson = lessons['double-check'] as SectionLesson
  const positions = [...lesson.sections.map(section => section.steps.reduce((session, step) => play(session, step.uci), start(section.startingFen))),
    ...lesson.exercises.flatMap(exercise => exercise.acceptedMoves.map(uci => play(start(exercise.startingFen), uci)))]
  for (const session of positions) {
    const chess = new Chess(session.position.fen)
    const king = [...session.position.pieces].find(([, piece]) => piece.color === session.position.turn && piece.type === 'k')![0]
    expect(chess.attackers(king, session.position.turn === 'w' ? 'b' : 'w')).toHaveLength(2)
    expect(session.position.legal.every(move => move.from === king)).toBe(true)
  }
  expect(positions[2].position.status).toBe('Checkmate')
})
test('rook connection exercises accept each mutually defending arrangement', () => {
  const lesson = lessons['connected-rooks'] as SectionLesson
  for (const exercise of lesson.exercises) for (const uci of exercise.acceptedMoves) {
    const session = play(start(exercise.startingFen), uci)
    const rooks = [...session.position.pieces].filter(([, piece]) => piece.type === 'r' && piece.color === 'w').map(([square]) => square)
    const chess = new Chess(session.position.fen)
    expect(chess.attackers(rooks[0], 'w')).toContain(rooks[1])
    expect(chess.attackers(rooks[1], 'w')).toContain(rooks[0])
  }
})
