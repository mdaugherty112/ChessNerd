import { expect, test } from 'vitest'
import { toggleMark } from './manualAnnotations'
test('manual marks toggle independently and can change color', () => {
  const first = toggleMark({ arrows: [], highlights: {} }, 'e4', 'f6', 'blue')
  expect(first.arrows[0]).toMatchObject({ shape: 'knight', color: 'blue' })
  const both = toggleMark(first, 'a1', 'a1', 'yellow')
  expect(both.highlights.a1).toBe('yellow')
  const changed = toggleMark(both, 'e4', 'f6', 'red')
  expect(changed.arrows).toHaveLength(1)
  expect(toggleMark(changed, 'e4', 'f6', 'red')).toEqual({ arrows: [], highlights: { a1: 'yellow' } })
})
