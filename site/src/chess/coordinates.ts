import type { Square } from './rules'

// Row and column are screen coordinates, with (0, 0) at the top left.
export function squareAt(row: number, column: number, flipped: boolean): Square | undefined {
  if (row < 0 || row > 7 || column < 0 || column > 7) return undefined
  return ('abcdefgh'[flipped ? 7 - column : column] + (flipped ? row + 1 : 8 - row)) as Square
}
