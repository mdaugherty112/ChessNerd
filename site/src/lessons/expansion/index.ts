import { fork, pin, skewer, doubleAttack, discoveredAttack, discoveredCheck, doubleCheck } from '../tactics/fundamental'
import { pieceLessons } from '../fundamentals'
import { castling, enPassant, promotion } from './special'
import { check, checkmate, stalemate, draws } from './outcomes'
import { algebraic } from './notation'
import type { Lesson } from '../lesson'

export const lessons: Partial<Record<string, Lesson>> = { ...pieceLessons, fork, pin, skewer, 'double-attack': doubleAttack, 'discovered-attack': discoveredAttack, 'discovered-check': discoveredCheck, 'double-check': doubleCheck, castling, 'en-passant': enPassant, promotion, check, checkmate, stalemate, draws, algebraic }
