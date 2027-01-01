import type { Rating } from './TerminologyPage'
import { glossaryById } from '../glossary/data'

export const masteryKey = 'chessnerd.terminology-progress'
const day = 24 * 60 * 60 * 1000
const intervals = [1, 3, 7, 14, 30]
const ratings: Rating[] = ['Again','Hard','Good','Easy']
export type ReviewEvent = { at: number, rating: Rating, correct?: boolean }
export type Mastery = { version: 1, reviews: Record<string, ReviewEvent[]> }
export const emptyMastery = (): Mastery => ({ version: 1, reviews: {} })
export function summarize(history: readonly ReviewEvent[], now = Date.now()) {
  let stage = -1, due = 0, interval = 0, correct = 0, incorrect = 0, independent = false
  const successfulDays = new Set<number>()
  for (const review of history) {
    if (review.correct === true) correct++
    if (review.correct === false) incorrect++
    if (review.rating === 'Again' || review.correct === false) {
      stage = -1
      interval = 10 / (24 * 60)
      successfulDays.clear()
      independent = false
    } else if (review.rating === 'Hard') {
      interval = 1
    } else {
      stage = Math.min(intervals.length - 1, stage + (review.rating === 'Easy' ? 2 : 1))
      interval = intervals[stage]
      successfulDays.add(Math.floor(review.at / day))
      independent ||= review.correct === true
    }
    due = review.at + interval * day
  }
  return { correct, incorrect, attempts: correct + incorrect, studied: history.length, due, interval,
    needsReview: history.length > 0 && due <= now,
    difficult: history.at(-1)?.rating === 'Hard' || history.at(-1)?.rating === 'Again' || history.at(-1)?.correct === false,
    mastered: successfulDays.size >= 3 && interval >= 7 && independent,
    successfulDays: successfulDays.size }
}
export function recordReview(progress: Mastery, id: string, review: ReviewEvent): Mastery {
  if (!glossaryById.has(id)) return progress
  return { version: 1, reviews: { ...progress.reviews, [id]: [...(progress.reviews[id] ?? []), review] } }
}
export function decodeMastery(value: unknown): Mastery {
  const progress = emptyMastery()
  if (!value || typeof value !== 'object' || !('version' in value) || value.version !== 1 ||
      !('reviews' in value) || !value.reviews || typeof value.reviews !== 'object' || Array.isArray(value.reviews)) return progress
  for (const [id, history] of Object.entries(value.reviews)) {
    if (!glossaryById.has(id) || !Array.isArray(history)) continue
    progress.reviews[id] = history.filter((event): event is ReviewEvent => !!event && typeof event === 'object' &&
      Number.isFinite(event.at) && event.at >= 0 && event.at <= 8.64e15 &&
      ratings.includes(event.rating) && (event.correct === undefined || typeof event.correct === 'boolean'))
      .map(event => ({ at: event.at, rating: event.rating, correct: event.correct })).sort((a, b) => a.at - b.at)
  }
  return progress
}
export function readMastery(storage?: Pick<Storage, 'getItem'>): Mastery {
  try { return decodeMastery(JSON.parse((storage ?? localStorage).getItem(masteryKey) ?? 'null')) }
  catch { return emptyMastery() }
}
export function saveMastery(progress: Mastery, storage?: Pick<Storage, 'setItem'>): boolean {
  try { (storage ?? localStorage).setItem(masteryKey, JSON.stringify(progress)); return true }
  catch { return false }
}
