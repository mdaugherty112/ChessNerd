import { pieceLessons } from '../fundamentals'
import { castling, enPassant, promotion } from './special'
import type { Lesson } from '../lesson'

export const lessons: Partial<Record<string, Lesson>> = { ...pieceLessons, castling, 'en-passant': enPassant, promotion }
