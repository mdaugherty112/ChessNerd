import { expect, test } from 'vitest'
import { library, movement, pathFor, type Topic } from './library'

test('every shareable topic resolves to its own breadcrumb trail', () => {
  function walk(topics: Topic[], parents: Topic[]) {
    for (const topic of topics) {
      const path = [...parents, topic]
      expect(pathFor('#' + topic.id)).toEqual(path)
      if (topic.children) walk(topic.children, path)
    }
  }
  walk(library, [])
})

test('home and stale links recover to the piece overview', () => {
  for (const hash of ['', '#does-not-exist', '#%']) {
    expect(pathFor(hash).at(-1)).toBe(movement)
  }
})
