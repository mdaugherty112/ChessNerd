import { expect, test } from 'vitest'
import { createQuestions, formats } from './questions'
import { positionFromFen } from '../chess/rules'

test('training formats reuse glossary answers and validate every application move', () => {
  for (const format of formats) {
    const questions = createQuestions('', format)
    expect(questions.length).toBeGreaterThan(0)
    for (const q of questions) {
      if (q.format === 'Term to definition') expect(q.answer).toBe(q.term.definition)
      if (q.options.length) expect(q.options.filter(value => value === q.answer)).toHaveLength(1)
      if (q.acceptedMoves) {
        const position = positionFromFen(q.fen!)
        for (const move of q.acceptedMoves) expect(position.legal.some(item => item.uci === move), q.id + ' ' + move).toBe(true)
      }
    }
  }
  expect(createQuestions('Fundamental Tactics', 'Term to definition')).toHaveLength(9)
})
