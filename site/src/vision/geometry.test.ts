import { expect, test } from 'vitest'
import { activities, generateQuestion } from './activities'
import { knightDistances, shortestKnightRoutes, isShortestKnightRoute, squareColor, squares, knightDestinations, sliderDestinations } from './geometry'
import { decodeVision, emptyVision, updateVision } from './progress'
test('all 4096 geometric knight routes are reachable, shortest and valid', () => {
  for (const from of squares) {
    const distances = knightDistances(from)
    expect(distances.size).toBe(64)
    for (const to of squares) {
      const routes = shortestKnightRoutes(from, to, 2)
      expect(routes[0].length - 1).toBe(distances.get(to))
      for (const route of routes) expect(isShortestKnightRoute(route, from, to)).toBe(true)
    }
    for (const to of knightDestinations(from)) expect(squareColor(to)).not.toBe(squareColor(from))
  }
  expect(knightDestinations('a1')).toHaveLength(2)
  expect(knightDestinations('d4')).toHaveLength(8)
  expect(squareColor('a1')).toBe('Dark')
  expect(shortestKnightRoutes('a1','d4').length).toBeGreaterThan(1)
  const blockers = new Map([['d5' as const, { color: 'w' as const, type: 'p' as const }]])
  expect(sliderDestinations('d4', 'r', blockers)).toContain('d5')
  expect(sliderDestinations('d4', 'r', blockers)).not.toContain('d6')
})
test('every exercise variant produces a valid question', () => {
  for (const activity of activities) for (const variant of activity.variants) {
    const question = generateQuestion(activity, variant)
    expect(question.prompt).toBeTruthy()
    if (question.mode === 'choice') expect(question.options).toContain(question.answers[0])
    if (question.mode === 'route') expect(isShortestKnightRoute(question.answers as never, question.from!, question.to!)).toBe(true)
  }
})
test('vision statistics persist separately and tolerate malformed data', () => {
  const progress = updateVision(emptyVision(), 'vision-coordinates/Select coordinate', { correct: false, first: false, ms: 250, missed: ['a1'] })
  expect(decodeVision(JSON.parse(JSON.stringify(progress)))).toEqual(progress)
  expect(decodeVision({ version: 2 })).toEqual(emptyVision())
})
