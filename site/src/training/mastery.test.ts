import { expect, test } from 'vitest'
import { decodeMastery, emptyMastery, recordReview, summarize } from './mastery'
const day = 86400000
test('spaced repetition advances, resets and requires repeated independent evidence', () => {
  let progress = emptyMastery()
  progress = recordReview(progress, 'fork', { at: day, rating: 'Good', correct: true })
  expect(summarize(progress.reviews.fork, day)).toMatchObject({ interval: 1, mastered: false })
  progress = recordReview(progress, 'fork', { at: day * 2, rating: 'Good' })
  progress = recordReview(progress, 'fork', { at: day * 5, rating: 'Good' })
  expect(summarize(progress.reviews.fork, day * 5)).toMatchObject({ interval: 7, mastered: true, correct: 1, attempts: 1 })
  progress = recordReview(progress, 'fork', { at: day * 12, rating: 'Easy', correct: false })
  expect(summarize(progress.reviews.fork, day * 12 + 600000)).toMatchObject({ mastered: false, needsReview: true, incorrect: 1 })
  expect(decodeMastery(JSON.parse(JSON.stringify(progress)))).toEqual(decodeMastery(progress))
  expect(decodeMastery({ version: 1, reviews: { fork: [{ at: 'invalid', rating: 'Good' }], unknown: [] } })).toEqual({ version: 1, reviews: { fork: [] } })
})
