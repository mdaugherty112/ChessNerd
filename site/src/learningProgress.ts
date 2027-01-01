export type LessonRecord = { started: boolean, learnComplete: boolean, practiceComplete: boolean }
export type LearningProgress = { version: 1, lessons: Record<string, LessonRecord> }
export type ProgressUpdate = Partial<LessonRecord>

export const learningProgressKey = 'chessnerd.learning-progress'
const emptyRecord = (): LessonRecord => ({ started: false, learnComplete: false, practiceComplete: false })

export function emptyLearningProgress(): LearningProgress {
  return { version: 1, lessons: {} }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function keyFor(courseId: string, lessonId: string) {
  return courseId + '/' + lessonId
}

export function decodeLearningProgress(value: unknown): LearningProgress | undefined {
  if (!isObject(value) || value.version !== 1 || !isObject(value.lessons)) return
  const lessons: Record<string, LessonRecord> = {}
  for (const [key, record] of Object.entries(value.lessons)) {
    if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(key) || !isObject(record) ||
        typeof record.started !== 'boolean' || typeof record.learnComplete !== 'boolean' ||
        typeof record.practiceComplete !== 'boolean') continue
    lessons[key] = {
      started: record.started || record.learnComplete || record.practiceComplete,
      learnComplete: record.learnComplete,
      practiceComplete: record.practiceComplete,
    }
  }
  return { version: 1, lessons }
}

export function parseLearningProgress(text: string): LearningProgress | undefined {
  try { return decodeLearningProgress(JSON.parse(text)) } catch { return }
}

export function readLearningProgress(storage?: Pick<Storage, 'getItem'>): LearningProgress {
  try {
    const value = (storage ?? localStorage).getItem(learningProgressKey)
    return value === null ? emptyLearningProgress() : parseLearningProgress(value) ?? emptyLearningProgress()
  } catch { return emptyLearningProgress() }
}

export function saveLearningProgress(progress: LearningProgress, storage?: Pick<Storage, 'setItem'>): boolean {
  try {
    (storage ?? localStorage).setItem(learningProgressKey, JSON.stringify(progress))
    return true
  } catch { return false }
}

export function updateLessonProgress(progress: LearningProgress, courseId: string, lessonId: string,
  update: ProgressUpdate): LearningProgress {
  const key = keyFor(courseId, lessonId)
  const prior = progress.lessons[key] ?? emptyRecord()
  const next = {
    started: prior.started || update.started === true || update.learnComplete === true || update.practiceComplete === true,
    learnComplete: prior.learnComplete || update.learnComplete === true,
    practiceComplete: prior.practiceComplete || update.practiceComplete === true,
  }
  if (next.started === prior.started && next.learnComplete === prior.learnComplete &&
      next.practiceComplete === prior.practiceComplete) return progress
  return { version: 1, lessons: { ...progress.lessons, [key]: next } }
}

export function lessonRecord(progress: LearningProgress, courseId: string, lessonId: string): LessonRecord {
  return progress.lessons[keyFor(courseId, lessonId)] ?? emptyRecord()
}

export function lessonStatus(record: LessonRecord, learnOnly = false) {
  if (learnOnly && record.learnComplete) return { id: 'complete', label: 'Learn complete', symbol: '✓' }
  if (record.learnComplete && record.practiceComplete) return { id: 'complete', label: 'Learn and Practice complete', symbol: '✓✓' }
  if (record.learnComplete) return { id: 'learn-complete', label: 'Learn complete', symbol: '✓' }
  if (record.started || record.practiceComplete) return {
    id: 'in-progress', label: record.practiceComplete ? 'In progress · Practice complete' : 'In progress', symbol: '◐',
  }
  return { id: 'not-started', label: 'Not started', symbol: '○' }
}
