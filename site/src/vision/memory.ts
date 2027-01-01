import type { Piece, Square } from '../chess/rules'
import { positionFromFen, startingPosition } from '../chess/rules'
import { play, start } from '../chess/session'
import { studyFen } from '../chess/studyFen'
import type { Annotations, SquareMark } from '../components/board/InstructionalOverlay'
import { squareCoordinates } from '../chess/coordinates'
import { squares } from './geometry'
import { shuffle } from '../training/questions'

export type Layout = ReadonlyMap<Square, Piece>
export type PositionSource = 'random' | 'curated'
export const memoryPresets = [
  { name: 'Beginner', count: 4, seconds: 30 },
  { name: 'Intermediate', count: 8, seconds: 20 },
  { name: 'Advanced', count: 14, seconds: 12 },
  { name: 'Expert', count: 20, seconds: 8 },
] as const

const material: Piece['type'][] = ['q','r','r','b','b','n','n','p','p','p','p','p','p','p','p']
export const palette: Piece[] = (['w','b'] as const).flatMap(color =>
  (['k','q','r','b','n','p'] as const).map(type => ({ color, type })))

function neighboring(a: Square, b: Square) {
  const from = squareCoordinates(a, false), to = squareCoordinates(b, false)
  return Math.max(Math.abs(from.row - to.row), Math.abs(from.column - to.column)) <= 1
}

// Random study layouts use normal material limits, distinct non-adjacent kings
// and no pawns on promotion ranks. They are memory diagrams, so reachability
// and whose turn it is are deliberately irrelevant.
export function randomMemoryLayout(count: number, random = Math.random): Layout {
  if (!Number.isInteger(count) || count < 2 || count > 32) throw new RangeError('Piece count must be between 2 and 32')
  const available = shuffle(squares, random)
  const white = available.pop()!
  const black = available.splice(available.findIndex(square => !neighboring(white, square)), 1)[0]
  const layout = new Map<Square, Piece>([[white, { type: 'k', color: 'w' }], [black, { type: 'k', color: 'b' }]])
  const remaining = shuffle((['w','b'] as const).flatMap(color => material.map(type => ({ color, type }))), random)
    .slice(0, count - 2).sort((a, b) => Number(b.type === 'p') - Number(a.type === 'p'))
  for (const piece of remaining) {
    const index = available.findIndex(square => piece.type !== 'p' || (square[1] !== '1' && square[1] !== '8'))
    layout.set(available.splice(index, 1)[0], piece)
  }
  return layout
}

function openingFen(moves: string[]) {
  let session = start(startingPosition)
  for (const uci of moves) {
    const next = play(session, uci)
    if (session === next) throw new Error('Invalid curated opening move: ' + uci)
    session = next
  }
  return session.position.fen
}
export const curatedMemoryPositions = [
  { name: 'Opposing kings and center pawns', fen: studyFen('Kf3 kf6 Pe4 pe5') },
  { name: 'Separated pawns', fen: studyFen('Kd3 kd6 Pb4 pc6') },
  { name: 'Central pawns and rooks', fen: studyFen('Ke1 ke8 Ra1 rh8 Pd4 Pe4 pd5 pe5') },
  { name: 'Bishops near castled kings', fen: studyFen('Kg1 kg8 Bc4 bf5 Pf2 Pg2 pf7 pg7') },
  { name: 'Active minor pieces', fen: studyFen('Kg1 kg8 Ra1 ra8 Bc4 bf5 Nf3 nc6 Pa2 Pc2 Pg2 pa7 pc7 pf7') },
  { name: 'Central outposts', fen: studyFen('Kg1 kg8 Rd1 rd8 Be3 be6 Nc3 nf6 Pb2 Pd4 Ph2 pb7 pd5 ph7') },
  { name: 'Central tension', fen: studyFen('Kg1 kg8 Qd2 qd7 Ra1 ra8 Be3 be6 Nc3 nc6 Pa2 Pb2 Pd4 Pf2 Pg2 pa7 pb7 pd5 pf7 pg7') },
  { name: 'Closed center', fen: studyFen('Kg1 kg8 Qc2 qc7 Rf1 rf8 Bd3 bd6 Ne2 ne7 Pa2 Pc3 Pe4 Pg2 Ph2 pa7 pc6 pe5 pg7 ph7') },
  { name: 'Bishop exchange in an open game', fen: openingFen(['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6','b5c6','d7c6']) },
  { name: 'Central pawn exchange', fen: openingFen(['d2d4','d7d5','c2c4','d5c4','e2e3','b7b5']) },
  { name: 'Early pawn capture', fen: openingFen(['e2e4','d7d5','e4d5']) },
  { name: 'Queen recapture in the center', fen: openingFen(['e2e4','d7d5','e4d5','d8d5']) },
  { name: 'Both knights developed', fen: openingFen(['g1f3','d7d5','d2d4','g8f6']) },
  { name: 'Bishops preparing development', fen: openingFen(['g2g3','b7b6','f1g2','c8b7']) },
].map(example => ({ ...example, count: positionFromFen(example.fen).pieces.size }))
export const curatedCounts = [...new Set(curatedMemoryPositions.map(example => example.count))].sort((a, b) => a - b)

function samePiece(a?: Piece, b?: Piece) { return !!a && !!b && a.type === b.type && a.color === b.color }
export function layoutSignature(layout: Layout) {
  return [...layout].sort(([a], [b]) => a.localeCompare(b)).map(([square, piece]) => square + piece.color + piece.type).join(',')
}
export function memoryPosition(source: PositionSource, count: number, previous?: Layout, random = Math.random): { layout: Layout, name?: string } {
  if (source === 'curated') {
    const matches = curatedMemoryPositions.filter(example => example.count === count)
      .map(example => ({ layout: positionFromFen(example.fen).pieces, name: example.name }))
    if (!matches.length) throw new Error('No curated positions with that piece count')
    const different = previous ? matches.filter(example => layoutSignature(example.layout) !== layoutSignature(previous)) : matches
    return shuffle(different.length ? different : matches, random)[0]
  }
  const layout = randomMemoryLayout(count, random)
  if (previous && layoutSignature(layout) === layoutSignature(previous)) {
    const result = new Map(layout)
    const white = [...layout].find(([, piece]) => piece.type === 'k' && piece.color === 'w')![0]
    const black = [...layout].find(([, piece]) => piece.type === 'k' && piece.color === 'b')![0]
    const alternative = squares.find(square => !result.has(square) && !neighboring(square, black))!
    result.delete(white); result.set(alternative, { type: 'k', color: 'w' })
    return { layout: result }
  }
  return { layout }
}

export function placePiece(layout: Layout, piece: Piece, to: Square, from?: Square): Layout {
  const next = new Map(layout)
  if (from) next.delete(from)
  next.set(to, piece)
  return next
}
export function removePiece(layout: Layout, square: Square): Layout {
  const next = new Map(layout)
  next.delete(square)
  return next
}

export type MemoryComparison = {
  correct: number
  incorrect: number
  missing: number
  accuracy: number
  reconstructed: Annotations
  original: Annotations
}
export function compareMemory(original: Layout, placed: Layout): MemoryComparison {
  const occupied = new Set([...original.keys(), ...placed.keys()])
  const reconstructed: Partial<Record<Square, SquareMark>> = {}
  const expected: Partial<Record<Square, SquareMark>> = {}
  const reconstructionLabels: Partial<Record<Square, string>> = {}
  const expectedLabels: Partial<Record<Square, string>> = {}
  let correct = 0, incorrect = 0, missing = 0
  for (const square of occupied) {
    const target = original.get(square), actual = placed.get(square)
    if (samePiece(target, actual)) {
      correct++; reconstructed[square] = expected[square] = 'green'
      reconstructionLabels[square] = expectedLabels[square] = 'correct piece'
    } else if (actual) {
      incorrect++; reconstructed[square] = 'red'; expected[square] = target ? 'yellow' : 'red'
      reconstructionLabels[square] = target ? 'wrong piece or color' : 'extra piece'
      expectedLabels[square] = target ? 'expected piece' : 'extra piece was placed here'
    } else {
      missing++; reconstructed[square] = expected[square] = 'yellow'
      reconstructionLabels[square] = expectedLabels[square] = 'missing piece'
    }
  }
  return { correct, incorrect, missing, accuracy: occupied.size ? correct / occupied.size : 0,
    reconstructed: { squares: reconstructed, squareLabels: reconstructionLabels },
    original: { squares: expected, squareLabels: expectedLabels } }
}
