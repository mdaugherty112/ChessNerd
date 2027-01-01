import type { Square } from './rules'

// Compact authored positions use standard piece letters (uppercase White, lowercase Black).
export function studyFen(placements: string, turn: 'w' | 'b' = 'w'): string {
  const pieces = new Map<Square, string>()
  for (const placement of placements.split(' ')) {
    const piece = placement[0], square = placement.slice(1) as Square
    if (!/^[prnbqkPRNBQK][a-h][1-8]$/.test(placement) || pieces.has(square)) throw new Error('Invalid study placement: ' + placement)
    pieces.set(square, piece)
  }
  const ranks = Array.from({ length: 8 }, (_, row) => Array.from('abcdefgh', file =>
    pieces.get((file + (8 - row)) as Square) ?? '1').join('').replace(/1+/g, empty => String(empty.length)))
  return ranks.join('/') + ' ' + turn + ' - - 0 1'
}
