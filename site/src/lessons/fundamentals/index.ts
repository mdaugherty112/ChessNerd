import type { Lesson } from '../lesson'
import { pawn } from './pawn'
import { knight } from './knight'
import { bishop } from './bishop'
import { rook } from './rook'
import { queen } from './queen'
import { king } from './king'

export const pieceLessons: Partial<Record<string, Lesson>> = {
  pawn, knight, bishop, rook, queen, king,
}
