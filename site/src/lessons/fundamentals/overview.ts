import type { Piece, Square } from '../../chess/rules'
import type { Annotations } from '../../components/board/InstructionalOverlay'
import type { Explanation } from '../lesson'

// Each ray lists every landing square, nearest first, on an empty board.
export const straightRays: Square[][] = [
  ['c4', 'b4', 'a4'], ['e4', 'f4', 'g4', 'h4'],
  ['d5', 'd6', 'd7', 'd8'], ['d3', 'd2', 'd1'],
]
export const diagonalRays: Square[][] = [
  ['c5', 'b6', 'a7'], ['e5', 'f6', 'g7', 'h8'],
  ['c3', 'b2', 'a1'], ['e3', 'f2', 'g1'],
]

export function movementOverview(type: Piece['type'], text: string, rays: Square[][]): Explanation {
  const squares: Annotations['squares'] = {}
  for (const square of rays.flat()) squares[square] = 'green'
  return {
    title: 'Movement overview',
    text,
    diagram: { kind: 'diagram', pieces: new Map([['d4', { type, color: 'w' }]]) },
    annotations: {
      squares,
      arrows: rays.map(ray => ({
        from: 'd4', to: ray[ray.length - 1], color: 'green',
        shape: type === 'n' ? 'knight' : undefined,
      })),
    },
  }
}
