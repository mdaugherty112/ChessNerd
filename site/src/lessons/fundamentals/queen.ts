import type { SectionLesson } from '../lesson'
import { movementOverview, straightRays, diagonalRays } from './overview'

export const queen: SectionLesson = {
  title: 'Queen',
  sections: [
    {
      title: 'Straight and diagonal movement',
      startingFen: '8/7k/8/8/3Q4/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'd4d6',
        explanations: [
          movementOverview('q',
            'A queen slides along ranks, files and diagonals in all eight directions. On an empty board she can stop at any highlighted square along an arrow.',
            [...straightRays, ...diagonalRays]),
          {
            title: 'Move like a rook',
            text: 'A queen can slide any number of squares along a clear rank or file. From d4 she can move sideways or vertically.',
            annotations: {
              squares: { d8: 'green', d1: 'green', a4: 'green', h4: 'green' },
              arrows: [
                { from: 'd4', to: 'd8', color: 'green' },
                { from: 'd4', to: 'd1', color: 'green' },
                { from: 'd4', to: 'a4', color: 'green' },
                { from: 'd4', to: 'h4', color: 'green' },
              ],
            },
          },
          {
            title: 'Follow the file',
            text: 'Watch the queen slide two ranks up to d6.',
            annotations: { squares: { d6: 'green' }, arrows: [{ from: 'd4', to: 'd6', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The queen reached d6 by moving straight along the d-file.',
    },
    {
      title: 'Diagonal movement',
      startingFen: '8/7k/8/8/8/2Q5/8/7K w - - 0 1',
      steps: [{
        uci: 'c3f6',
        explanations: [
          {
            title: 'Move like a bishop',
            text: 'A queen can also slide along a clear diagonal. Each step changes the rank and file by the same amount. An L-shaped move is illegal.',
            annotations: {
              squares: { a5: 'green', f6: 'green', e1: 'green', a1: 'green' },
              arrows: [
                { from: 'c3', to: 'a5', color: 'green' },
                { from: 'c3', to: 'f6', color: 'green' },
                { from: 'c3', to: 'e1', color: 'green' },
                { from: 'c3', to: 'a1', color: 'green' },
              ],
            },
          },
        ],
      }],
      conclusion: 'The queen reached f6 by moving three squares diagonally. Her straight and diagonal moves share one rule: follow a clear line.',
    },
    {
      title: 'Blocked paths',
      startingFen: '1k6/8/4P1P1/8/4Q3/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'e4e5',
        explanations: [
          {
            title: 'Stop at an obstruction',
            text: 'The queen cannot jump over pieces. The pawn on e6 blocks the file and the pawn on g6 blocks the diagonal. Both e5 and f5 are reachable before the blockers.',
            annotations: { squares: { e5: 'green', f5: 'green' }, arrows: [{ from: 'e4', to: 'e5', color: 'green' }, { from: 'e4', to: 'f5', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The queen stopped on e5 before the friendly pawn.',
    },
    {
      title: 'Capturing',
      startingFen: '1k6/8/6p1/8/1p2Q3/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'e4g6',
        explanations: [
          {
            title: 'Capture along either kind of line',
            text: 'The queen can capture the pawn on b4 along a rank or on g6 along a diagonal. A queen moves and captures by the same rules.',
            annotations: { squares: { b4: 'red', g6: 'red' }, arrows: [{ from: 'e4', to: 'b4', color: 'red' }, { from: 'e4', to: 'g6', color: 'red' }] },
          },
        ],
      }],
      conclusion: 'The queen captured the pawn on g6. The pawn on b4 remains on the board.',
    },
  ],
  exercises: [
    {
      startingFen: '7k/8/8/3Q4/8/8/8/K7 w - - 0 1',
      objective: 'Move the queen on d5 exactly two files sideways.',
      acceptedMoves: ['d5b5', 'd5f5'],
      hint: 'Stay on rank 5 and travel two files.',
      annotations: { squares: { b5: 'green', f5: 'green' }, arrows: [{ from: 'd5', to: 'b5', color: 'green' }, { from: 'd5', to: 'f5', color: 'green' }] },
      success: 'The queen can slide horizontally like a rook.',
    },
    {
      startingFen: '7k/8/8/8/8/5Q2/8/K7 w - - 0 1',
      objective: 'Move the queen on f3 one square diagonally toward rank 4.',
      acceptedMoves: ['f3e4', 'f3g4'],
      hint: 'Change both file and rank by one square.',
      annotations: { squares: { e4: 'green', g4: 'green' }, arrows: [{ from: 'f3', to: 'e4', color: 'green' }, { from: 'f3', to: 'g4', color: 'green' }] },
      success: 'The queen can slide diagonally like a bishop.',
    },
    {
      startingFen: '7k/8/2P1P3/8/2Q5/8/8/K7 w - - 0 1',
      objective: 'Move the queen on c4 one square toward either friendly pawn.',
      acceptedMoves: ['c4c5', 'c4d5'],
      hint: 'Stop before the pawns on c6 and e6.',
      annotations: { squares: { c5: 'green', d5: 'green' }, arrows: [{ from: 'c4', to: 'c5', color: 'green' }, { from: 'c4', to: 'd5', color: 'green' }] },
      success: 'Both the straight and diagonal paths stop at a friendly piece.',
    },
    {
      startingFen: 'k7/8/3p1p2/8/5Q2/8/8/K7 w - - 0 1',
      objective: 'Capture either opposing pawn using the queen on f4.',
      acceptedMoves: ['f4f6', 'f4d6'],
      hint: 'One target is straight ahead and the other is diagonal.',
      annotations: { squares: { f6: 'red', d6: 'red' }, arrows: [{ from: 'f4', to: 'f6', color: 'red' }, { from: 'f4', to: 'd6', color: 'red' }] },
      success: 'The queen captures along either an open file or an open diagonal.',
    },
    {
      startingFen: '7k/8/8/1q6/8/1P6/1P6/7K b - - 0 1',
      objective: 'Use Black’s queen to capture the nearest white pawn on the b-file.',
      acceptedMoves: ['b5b3'],
      hint: 'The pawn on b3 blocks the path to b2.',
      annotations: { squares: { b3: 'red' }, arrows: [{ from: 'b5', to: 'b3', color: 'red' }] },
      success: 'The queen stops on the captured piece’s square.',
    },
  ],
}
