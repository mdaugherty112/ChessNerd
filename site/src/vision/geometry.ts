import { Chess } from 'chess.js'
import { squareAt, squareCoordinates } from '../chess/coordinates'
import type { InstructionalDiagram } from '../chess/diagram'
import type { Piece, Position, Square } from '../chess/rules'

export const squares = Array.from({ length: 64 }, (_, i) => squareAt(Math.floor(i / 8), i % 8, false)!)
export function squareColor(square: Square): 'Light' | 'Dark' {
  const { row, column } = squareCoordinates(square, false)
  return (row + column) % 2 ? 'Dark' : 'Light'
}
export function sameDiagonal(a: Square, b: Square) {
  const from = squareCoordinates(a, false), to = squareCoordinates(b, false)
  return a !== b && Math.abs(from.row - to.row) === Math.abs(from.column - to.column)
}
export function sharedRankFile(a: Square, b: Square) {
  return a !== b && (a[0] === b[0] || a[1] === b[1])
}
const knightOffsets = [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]]
const diagonals = [[1,1],[1,-1],[-1,1],[-1,-1]]
const orthogonals = [[1,0],[-1,0],[0,1],[0,-1]]
export function knightDestinations(from: Square): Square[] {
  const { row, column } = squareCoordinates(from, false)
  return knightOffsets.map(([dr, dc]) => squareAt(row + dr, column + dc, false)).filter((square): square is Square => !!square)
}
export function sliderDestinations(from: Square, type: 'b' | 'r' | 'q', occupied: ReadonlyMap<Square, Piece> = new Map()): Square[] {
  const { row, column } = squareCoordinates(from, false)
  const directions = type === 'b' ? diagonals : type === 'r' ? orthogonals : [...diagonals, ...orthogonals]
  const result: Square[] = []
  for (const [dr, dc] of directions) for (let step = 1; step <= 7; step++) {
    const target = squareAt(row + dr * step, column + dc * step, false)
    if (!target) break
    result.push(target)
    if (occupied.has(target)) break
  }
  return result
}
export function knightDistances(from: Square): Map<Square, number> {
  const distance = new Map<Square, number>([[from, 0]])
  const queue = [from]
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i]
    for (const target of knightDestinations(current)) if (!distance.has(target)) {
      distance.set(target, distance.get(current)! + 1)
      queue.push(target)
    }
  }
  return distance
}
export function shortestKnightRoutes(from: Square, to: Square, limit = 8): Square[][] {
  const distances = knightDistances(to)
  const routes: Square[][] = []
  function visit(path: Square[]) {
    if (routes.length >= limit) return
    const current = path.at(-1)!
    if (current === to) { routes.push(path); return }
    for (const target of knightDestinations(current)) if (distances.get(target) === distances.get(current)! - 1)
      visit([...path, target])
  }
  visit([from])
  return routes
}
export function isShortestKnightRoute(route: readonly Square[], from: Square, to: Square): boolean {
  return route[0] === from && route.at(-1) === to && route.length - 1 === knightDistances(from).get(to) &&
    route.slice(1).every((square, i) => knightDestinations(route[i]).includes(square))
}
export function diagram(pieces: readonly [Square, Piece][] = []): InstructionalDiagram {
  return { kind: 'diagram', pieces: new Map(pieces) }
}
export function singlePiece(square: Square, type: Piece['type']): InstructionalDiagram {
  return diagram([[square, { color: 'w', type }]])
}
export function attacksFrom(position: Position, from: Square) {
  const piece = position.pieces.get(from)
  if (!piece) return []
  const chess = new Chess(position.fen)
  return squares.filter(target => chess.attackers(target, piece.color).includes(from))
}
export function attackersOf(position: Position, target: Square, color: Piece['color']) {
  return new Chess(position.fen).attackers(target, color)
}
export function undefendedPieces(position: Position, color: Piece['color']) {
  return [...position.pieces].filter(([square, piece]) => piece.color === color && piece.type !== 'k' &&
    attackersOf(position, square, color).length === 0).map(([square]) => square)
}
