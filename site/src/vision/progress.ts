import type { Square } from '../chess/rules'
import { activities } from './activities'

export const visionKey = 'chessnerd.vision-progress'
export type Stats = { attempts: number, correct: number, firstCorrect: number, totalMs: number,
  missed: Partial<Record<Square, number>>, best: number, bestMs: number, sessions: number }
export type MemoryStats = { attempts: number, totalAccuracy: number, totalMs: number, correct: number, incorrect: number,
  missing: number, bestAccuracy: number, bestMs: number, perfect: number }
export type VisionProgress = { version: 1, activities: Record<string, Stats>, memory: Record<string, MemoryStats> }
export const emptyVision = (): VisionProgress => ({ version: 1, activities: {}, memory: {} })
const emptyStats = (): Stats => ({ attempts: 0, correct: 0, firstCorrect: 0, totalMs: 0, missed: {}, best: 0, bestMs: 0, sessions: 0 })

export function updateVision(progress: VisionProgress, key: string, result: { correct: boolean, first: boolean, ms: number, missed: Square[] }): VisionProgress {
  const prior = progress.activities[key] ?? emptyStats()
  const missed = { ...prior.missed }
  for (const square of new Set(result.missed)) missed[square] = (missed[square] ?? 0) + 1
  return { ...progress, activities: { ...progress.activities, [key]: {
    ...prior, attempts: prior.attempts + 1, correct: prior.correct + Number(result.correct),
    firstCorrect: prior.firstCorrect + Number(result.first), totalMs: prior.totalMs + result.ms, missed,
  } } }
}
export function finishVision(progress: VisionProgress, key: string, correct: number, ms: number): VisionProgress {
  const prior = progress.activities[key] ?? emptyStats()
  const improved = correct > prior.best || (correct === prior.best && (!prior.bestMs || ms < prior.bestMs))
  return { ...progress, activities: { ...progress.activities, [key]: { ...prior, sessions: prior.sessions + 1,
    best: improved ? correct : prior.best, bestMs: improved ? ms : prior.bestMs } } }
}
export function recordMemory(progress: VisionProgress, key: string, outcome: { accuracy: number, ms: number, correct: number, incorrect: number, missing: number }): VisionProgress {
  const prior = progress.memory[key] ?? { attempts: 0, totalAccuracy: 0, totalMs: 0, correct: 0, incorrect: 0, missing: 0, bestAccuracy: 0, bestMs: 0, perfect: 0 }
  const best = !prior.attempts || outcome.accuracy > prior.bestAccuracy || (outcome.accuracy === prior.bestAccuracy && outcome.ms < prior.bestMs)
  return { ...progress, memory: { ...progress.memory, [key]: {
    attempts: prior.attempts + 1, totalAccuracy: prior.totalAccuracy + outcome.accuracy, totalMs: prior.totalMs + outcome.ms,
    correct: prior.correct + outcome.correct, incorrect: prior.incorrect + outcome.incorrect, missing: prior.missing + outcome.missing,
    bestAccuracy: best ? outcome.accuracy : prior.bestAccuracy, bestMs: best ? outcome.ms : prior.bestMs, perfect: prior.perfect + Number(outcome.accuracy === 1),
  } } }
}
const validNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0
export function decodeVision(value: unknown): VisionProgress {
  const result = emptyVision()
  if (!value || typeof value !== 'object' || !('version' in value) || value.version !== 1 ||
      !('activities' in value) || !value.activities || typeof value.activities !== 'object' || Array.isArray(value.activities)) return result
  for (const [key, record] of Object.entries(value.activities)) {
    if (!activities.some(activity => key.startsWith(activity.id + '/')) || !record || typeof record !== 'object') continue
    const { attempts, correct, firstCorrect, totalMs, missed, best, bestMs, sessions } = record
    if (![attempts, correct, firstCorrect, totalMs, best, bestMs, sessions].every(validNumber) || correct > attempts || firstCorrect > correct) continue
    const squares: Stats['missed'] = {}
    if (missed && typeof missed === 'object') for (const [square, count] of Object.entries(missed))
      if (/^[a-h][1-8]$/.test(square) && validNumber(count)) squares[square as Square] = count
    result.activities[key] = { attempts, correct, firstCorrect, totalMs, missed: squares, best, bestMs, sessions }
  }
  if ('memory' in value && value.memory && typeof value.memory === 'object' && !Array.isArray(value.memory)) {
    for (const [key, record] of Object.entries(value.memory)) {
      if (!/^(random|curated)\/([2-9]|[12][0-9]|3[012])\/(untimed|[0-9]{1,3})\/(White|Black|Random)\/(labels|hidden)$/.test(key) || !record || typeof record !== 'object') continue
      const { attempts, totalAccuracy, totalMs, correct, incorrect, missing, bestAccuracy, bestMs, perfect } = record
      if (![attempts, totalAccuracy, totalMs, correct, incorrect, missing, bestAccuracy, bestMs, perfect].every(validNumber) ||
          ![attempts, correct, incorrect, missing, perfect].every(Number.isInteger) || bestAccuracy > 1 || totalAccuracy > attempts || perfect > attempts) continue
      result.memory[key] = { attempts, totalAccuracy, totalMs, correct, incorrect, missing, bestAccuracy, bestMs, perfect }
    }
  }
  return result
}
export function readVision(storage?: Pick<Storage, 'getItem'>) {
  try { return decodeVision(JSON.parse((storage ?? localStorage).getItem(visionKey) ?? 'null')) }
  catch { return emptyVision() }
}
export function saveVision(progress: VisionProgress, storage?: Pick<Storage, 'setItem'>): boolean {
  try { (storage ?? localStorage).setItem(visionKey, JSON.stringify(progress)); return true }
  catch { return false }
}
