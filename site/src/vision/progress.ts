import type { Square } from '../chess/rules'
import { activities } from './activities'

export const visionKey = 'chessnerd.vision-progress'
export type Stats = { attempts: number, correct: number, firstCorrect: number, totalMs: number,
  missed: Partial<Record<Square, number>>, best: number, bestMs: number, sessions: number }
export type VisionProgress = { version: 1, activities: Record<string, Stats> }
export const emptyVision = (): VisionProgress => ({ version: 1, activities: {} })
const emptyStats = (): Stats => ({ attempts: 0, correct: 0, firstCorrect: 0, totalMs: 0, missed: {}, best: 0, bestMs: 0, sessions: 0 })

export function updateVision(progress: VisionProgress, key: string, result: { correct: boolean, first: boolean, ms: number, missed: Square[] }): VisionProgress {
  const prior = progress.activities[key] ?? emptyStats()
  const missed = { ...prior.missed }
  for (const square of new Set(result.missed)) missed[square] = (missed[square] ?? 0) + 1
  return { version: 1, activities: { ...progress.activities, [key]: {
    ...prior, attempts: prior.attempts + 1, correct: prior.correct + Number(result.correct),
    firstCorrect: prior.firstCorrect + Number(result.first), totalMs: prior.totalMs + result.ms, missed,
  } } }
}
export function finishVision(progress: VisionProgress, key: string, correct: number, ms: number): VisionProgress {
  const prior = progress.activities[key] ?? emptyStats()
  const improved = correct > prior.best || (correct === prior.best && (!prior.bestMs || ms < prior.bestMs))
  return { version: 1, activities: { ...progress.activities, [key]: { ...prior, sessions: prior.sessions + 1,
    best: improved ? correct : prior.best, bestMs: improved ? ms : prior.bestMs } } }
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
