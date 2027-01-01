import { expect, test } from 'vitest'
import { courses, coursePosition } from './courses'
import { pieceLessons } from './lessons/fundamentals'

test('piece movement course metadata lists implemented lessons in its stable order', () => {
  expect(courses.map(course => course.id)).toEqual(['piece-movement', 'special-moves', 'game-outcomes', 'notation', 'fundamental-tactics', 'piece-coordination'])
  expect(courses[0].lessons.map(lesson => [lesson.id, lesson.title])).toEqual([
    ['pawn', 'Pawn'], ['knight', 'Knight'], ['bishop', 'Bishop'],
    ['rook', 'Rook'], ['queen', 'Queen'], ['king', 'King'],
  ])
  for (const lesson of courses[0].lessons) expect(pieceLessons[lesson.id]).toBeDefined()
})

test('course lookup handles the first and final lesson boundaries without inventing destinations', () => {
  expect(coursePosition('pawn')).toMatchObject({ index: 0, lesson: { id: 'pawn' } })
  expect(coursePosition('king')).toMatchObject({ index: 5, lesson: { id: 'king' } })
  expect(coursePosition('openings')).toBeUndefined()
})
