import { expect, test } from 'vitest'
import { courses } from './courses'
import { decodeLearningProgress, emptyLearningProgress, lessonRecord, lessonStatus, learningProgressKey,
  parseLearningProgress, readLearningProgress, saveLearningProgress, updateLessonProgress } from './learningProgress'

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    values,
  }
}

test('versioned progress round trips independently from appearance and ignores duplicate completions', () => {
  const storage = memoryStorage()
  let progress = readLearningProgress(storage)
  progress = updateLessonProgress(progress, 'piece-movement', 'pawn', { started: true })
  progress = updateLessonProgress(progress, 'piece-movement', 'pawn', { learnComplete: true })
  const saved = updateLessonProgress(progress, 'piece-movement', 'pawn', { learnComplete: true })
  expect(saved).toBe(progress)
  expect(saveLearningProgress(saved, storage)).toBe(true)
  expect(storage.values.has('chessnerd.preferences')).toBe(false)
  expect(readLearningProgress(storage)).toEqual(saved)
  expect(lessonRecord(saved, 'piece-movement', 'pawn')).toEqual({
    started: true, learnComplete: true, practiceComplete: false,
  })
  expect(lessonStatus(lessonRecord(saved, 'piece-movement', 'pawn')).label).toBe('Learn complete')
  expect(learningProgressKey).toBe('chessnerd.learning-progress')
})

test('malformed, missing, outdated, and blocked storage returns an empty session safely', () => {
  const empty = emptyLearningProgress()
  expect(readLearningProgress(memoryStorage())).toEqual(empty)
  for (const text of ['not json', 'null', '{"version":0,"lessons":{}}', '{"version":2,"lessons":{}}', '{"version":1,"lessons":[]}']) {
    expect(parseLearningProgress(text)).toBeUndefined()
    expect(readLearningProgress(memoryStorage({ [learningProgressKey]: text }))).toEqual(empty)
  }
  expect(decodeLearningProgress({ version: 1, lessons: {
    'piece-movement/pawn': { started: true, learnComplete: false, practiceComplete: false },
    'bad/id/extra': { started: true, learnComplete: true, practiceComplete: true },
    'piece-movement/knight': { started: 'yes', learnComplete: false, practiceComplete: false },
  } })).toEqual({ version: 1, lessons: {
    'piece-movement/pawn': { started: true, learnComplete: false, practiceComplete: false },
  } })
  expect(readLearningProgress({ getItem() { throw Error('blocked') } })).toEqual(empty)
  expect(saveLearningProgress(empty, { setItem() { throw Error('blocked') } })).toBe(false)
})

test('Learn and Practice remain independent and expose all four navigation states', () => {
  let progress = emptyLearningProgress()
  expect(lessonStatus(lessonRecord(progress, 'piece-movement', 'pawn')).label).toBe('Not started')
  progress = updateLessonProgress(progress, 'piece-movement', 'pawn', { started: true })
  expect(lessonStatus(lessonRecord(progress, 'piece-movement', 'pawn')).label).toBe('In progress')
  progress = updateLessonProgress(progress, 'piece-movement', 'pawn', { learnComplete: true })
  expect(lessonStatus(lessonRecord(progress, 'piece-movement', 'pawn')).label).toBe('Learn complete')
  progress = updateLessonProgress(progress, 'piece-movement', 'pawn', { practiceComplete: true })
  expect(lessonStatus(lessonRecord(progress, 'piece-movement', 'pawn')).label).toBe('Learn and Practice complete')
  const practiceFirst = updateLessonProgress(emptyLearningProgress(), 'piece-movement', 'knight', { practiceComplete: true })
  expect(lessonStatus(lessonRecord(practiceFirst, 'piece-movement', 'knight')).label).toBe('In progress · Practice complete')
  expect(courses[0].lessons.map(lesson => lesson.id)).toEqual(['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'])
})
