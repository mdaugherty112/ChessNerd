import type { SectionLesson } from '../lesson'
import { movementOverview, straightRays } from './overview'

export const rook: SectionLesson = {
  title: 'Rook',
  sections: [
    {
      title: 'Ranks and files',
      startingFen: '7k/8/8/8/3R4/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'd4g4',
        explanations: [
          movementOverview('r',
            'A rook slides horizontally along ranks and vertically along files. On an empty board it can reach any highlighted square in all four directions, stopping anywhere along an arrow.',
            straightRays),
          {
            title: 'Move sideways along a rank',
            text: 'A rook can slide any number of empty squares horizontally or vertically. On rank 4 it may travel left or right, but it cannot move diagonally.',
            annotations: { squares: { a4: 'green', h4: 'green' }, arrows: [{ from: 'd4', to: 'a4', color: 'green' }, { from: 'd4', to: 'h4', color: 'green' }] },
          },
          {
            title: 'Follow the rank',
            text: 'Watch the rook slide from d4 to g4 without changing rank.',
            annotations: { squares: { g4: 'green' }, arrows: [{ from: 'd4', to: 'g4', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The rook is now on g4, on the same rank.',
    },
    {
      title: 'Along files',
      startingFen: '7k/8/8/8/2R5/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'c4c7',
        explanations: [
          {
            title: 'Travel up or down a file',
            text: 'A rook can travel either direction along a file. The c-file is open, so the rook can move from c4 toward c8 or c1.',
            annotations: { squares: { c8: 'green', c1: 'green' }, arrows: [{ from: 'c4', to: 'c8', color: 'green' }, { from: 'c4', to: 'c1', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The rook moved to c7, keeping the same file.',
    },
    {
      title: 'Blocked paths',
      startingFen: '7k/8/3P4/8/3R1P2/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'd4e4',
        explanations: [
          {
            title: 'Friendly pieces stop the rook',
            text: 'The pawns on d6 and f4 block the rook. It may stop on d5 or e4 but cannot pass through or land on either friendly pawn.',
            annotations: { squares: { d5: 'green', e4: 'green' }, arrows: [{ from: 'd4', to: 'd5', color: 'green' }, { from: 'd4', to: 'e4', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The rook stops at e4 before the pawn on f4.',
    },
    {
      title: 'Capturing',
      startingFen: '7k/3p4/3p4/8/3R4/8/8/K7 w - - 0 1',
      steps: [{
        uci: 'd4d6',
        explanations: [
          {
            title: 'Capture along an open file',
            text: 'The rook can reach the first black pawn on d6. The next pawn on d7 is blocked by it and cannot be captured yet.',
            annotations: { squares: { d6: 'red' }, arrows: [{ from: 'd4', to: 'd6', color: 'red' }] },
          },
        ],
      }],
      conclusion: 'The rook captured on d6 and stopped there.',
    },
  ],
  exercises: [
    {
      startingFen: '7k/8/8/8/8/4R3/8/K7 w - - 0 1',
      objective: 'Move the rook on e3 exactly two files sideways.',
      acceptedMoves: ['e3c3', 'e3g3'],
      hint: 'Stay on rank 3 and count two files.',
      annotations: { squares: { c3: 'green', g3: 'green' }, arrows: [{ from: 'e3', to: 'c3', color: 'green' }, { from: 'e3', to: 'g3', color: 'green' }] },
      success: 'The rook moved horizontally without changing rank.',
    },
    {
      startingFen: '7k/8/8/5R2/8/8/8/K7 w - - 0 1',
      objective: 'Move the rook on f5 exactly three ranks backward.',
      acceptedMoves: ['f5f2'],
      hint: 'Follow the f-file to rank 2.',
      annotations: { squares: { f2: 'green' }, arrows: [{ from: 'f5', to: 'f2', color: 'green' }] },
      success: 'The rook can slide backward on the same file.',
    },
    {
      startingFen: '7k/8/8/2P5/8/2R1P3/8/K7 w - - 0 1',
      objective: 'Move the rook on c3 one square toward either friendly pawn.',
      acceptedMoves: ['c3c4', 'c3d3'],
      hint: 'The first empty squares before the two pawns are c4 and d3.',
      annotations: { squares: { c4: 'green', d3: 'green' }, arrows: [{ from: 'c3', to: 'c4', color: 'green' }, { from: 'c3', to: 'd3', color: 'green' }] },
      success: 'The rook cannot land on a friendly piece or move through it.',
    },
    {
      startingFen: '7k/8/4p3/8/1p2R3/8/8/K7 w - - 0 1',
      objective: 'Capture either opposing pawn with the rook on e4.',
      acceptedMoves: ['e4e6', 'e4b4'],
      hint: 'One pawn is on the e-file and one is on rank 4.',
      annotations: { squares: { e6: 'red', b4: 'red' }, arrows: [{ from: 'e4', to: 'e6', color: 'red' }, { from: 'e4', to: 'b4', color: 'red' }] },
      success: 'The rook captures along a clear rank or file.',
    },
    {
      startingFen: '7k/8/8/6r1/8/6P1/6P1/K7 b - - 0 1',
      objective: 'Use Black’s rook to capture the first white pawn down the g-file.',
      acceptedMoves: ['g5g3'],
      hint: 'The pawn on g3 blocks access to g2.',
      annotations: { squares: { g3: 'red' }, arrows: [{ from: 'g5', to: 'g3', color: 'red' }] },
      success: 'The rook stops on the first captured piece, even if another opponent stands behind it.',
    },
  ],
}
