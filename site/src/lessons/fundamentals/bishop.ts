import type { SectionLesson } from '../lesson'
import { movementOverview, diagonalRays } from './overview'

export const bishop: SectionLesson = {
  title: 'Bishop',
  sections: [
    {
      title: 'Diagonal movement',
      startingFen: '8/7k/8/8/3B4/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'd4g7',
        explanations: [
          movementOverview('b',
            'A bishop slides along any of the four diagonals. On an empty board it can reach any highlighted square, all the way to the edge. It can stop on any square along an arrow.',
            diagonalRays),
          {
            title: 'Slide along a diagonal',
            text: 'Watch the bishop move from d4 to g7, three diagonal steps along a clear path.',
            annotations: { squares: { g7: 'green' }, arrows: [{ from: 'd4', to: 'g7', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The bishop reached g7 in one move without jumping over anything.',
    },
    {
      title: 'Square colors',
      startingFen: 'k7/8/8/8/8/8/8/2B4K w - - 0 1',
      steps: [{
        uci: 'c1h6',
        explanations: [
          {
            title: 'Stay on the same color',
            text: 'The bishop on c1 starts on a dark square. Every diagonal step lands on another dark square, so the bishop can never reach a light square.',
            annotations: { squares: { a3: 'green', h6: 'green' }, arrows: [{ from: 'c1', to: 'a3', color: 'green' }, { from: 'c1', to: 'h6', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The bishop on h6 is still on a dark square.',
    },
    {
      title: 'Blocked paths',
      startingFen: 'k7/8/5P2/8/3B4/8/8/7K w - - 0 1',
      steps: [{
        uci: 'd4e5',
        explanations: [
          {
            title: 'Stop before a friendly piece',
            text: 'The friendly pawn on f6 blocks the entire diagonal beyond e5. The bishop cannot land on f6 or jump to g7 or h8.',
            annotations: { squares: { e5: 'green' }, arrows: [{ from: 'd4', to: 'e5', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The bishop stopped at e5, before the blocker.',
    },
    {
      title: 'Capturing',
      startingFen: 'k7/6p1/5p2/8/3B4/8/8/7K w - - 0 1',
      steps: [{
        uci: 'd4f6',
        explanations: [
          {
            title: 'Capture the first opponent along the diagonal',
            text: 'The opposing pawn on f6 is the first piece along this diagonal. The bishop can capture it but cannot reach past it to the pawn on g7.',
            annotations: { squares: { f6: 'red' }, arrows: [{ from: 'd4', to: 'f6', color: 'red' }] },
          },
        ],
      }],
      conclusion: 'The bishop occupies f6 after removing the first opposing pawn.',
    },
  ],
  exercises: [
    {
      startingFen: '7k/8/8/8/8/5B2/8/K7 w - - 0 1',
      objective: 'Move the bishop on f3 one square diagonally toward rank 4.',
      acceptedMoves: ['f3e4', 'f3g4'],
      hint: 'A diagonal step changes both rank and file.',
      annotations: { squares: { e4: 'green', g4: 'green' }, arrows: [{ from: 'f3', to: 'e4', color: 'green' }, { from: 'f3', to: 'g4', color: 'green' }] },
      success: 'The bishop moved one diagonal square and stayed on the same color.',
    },
    {
      startingFen: 'k7/8/8/8/8/8/1B6/7K w - - 0 1',
      objective: 'Move the bishop on b2 exactly three squares diagonally northeast.',
      acceptedMoves: ['b2e5'],
      hint: 'Count c3, d4 and e5.',
      annotations: { squares: { e5: 'green' }, arrows: [{ from: 'b2', to: 'e5', color: 'green' }] },
      success: 'All three diagonal steps stayed on the same square color.',
    },
    {
      startingFen: 'k7/8/8/6P1/8/4B3/8/7K w - - 0 1',
      objective: 'Move northeast from e3 as far as the friendly pawn allows.',
      acceptedMoves: ['e3f4'],
      hint: 'Stop on f4 before the pawn on g5.',
      annotations: { squares: { f4: 'green' }, arrows: [{ from: 'e3', to: 'f4', color: 'green' }] },
      success: 'A bishop cannot jump over or capture a friendly blocker.',
    },
    {
      startingFen: '7k/8/p3p3/8/2B5/8/8/7K w - - 0 1',
      objective: 'Capture either opposing pawn using the bishop on c4.',
      acceptedMoves: ['c4a6', 'c4e6'],
      hint: 'Both pawns are on open diagonals from c4.',
      annotations: { squares: { a6: 'red', e6: 'red' }, arrows: [{ from: 'c4', to: 'a6', color: 'red' }, { from: 'c4', to: 'e6', color: 'red' }] },
      success: 'A bishop captures by sliding onto an opposing piece’s square.',
    },
    {
      startingFen: 'k7/8/8/5B2/8/8/8/K7 w - - 0 1',
      objective: 'Move the bishop on f5 exactly two ranks backward.',
      acceptedMoves: ['f5d3', 'f5h3'],
      hint: 'The two diagonal destinations on rank 3 are d3 and h3.',
      annotations: { squares: { d3: 'green', h3: 'green' }, arrows: [{ from: 'f5', to: 'd3', color: 'green' }, { from: 'f5', to: 'h3', color: 'green' }] },
      success: 'Bishops slide backward diagonally as freely as forward.',
    },
  ],
}
