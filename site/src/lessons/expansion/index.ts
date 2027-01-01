import { pieceLessons } from '../fundamentals'
import { castling, enPassant, promotion } from './special'
import { check, checkmate, stalemate, draws } from './outcomes'
import { algebraic } from './notation'
import type { Lesson } from '../lesson'

export const lessons: Partial<Record<string, Lesson>> = { ...pieceLessons, castling, 'en-passant': enPassant, promotion, check, checkmate, stalemate, draws, algebraic }
