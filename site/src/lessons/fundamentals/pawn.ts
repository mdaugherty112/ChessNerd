import { startingPosition } from '../../chess/rules'
import type { Lesson } from '../lesson'

export const pawn: Lesson = {
  title: 'Pawn',
  startingFen: startingPosition,
  steps: [
    {
      uci: 'e2e4',
      objective: 'Move White’s pawn on e2 forward two squares.',
      hint: 'Move the white pawn from e2 to e4.',
      explanations: [{
        title: 'Movement overview',
        text: 'A white pawn moves toward rank 8; a black pawn moves toward rank 1. A pawn moves one square forward if it is empty. From its starting rank (2 for White, 7 for Black), it may move two squares if both are empty. The red squares show ordinary captures, which require an opposing piece one square diagonally forward. En passant is a special capture.',
        diagram: { kind: 'diagram', pieces: new Map([['e2', { type: 'p', color: 'w' }]]) },
        annotations: {
          squares: { e3: 'green', e4: 'green', d3: 'red', f3: 'red' },
          arrows: [
            { from: 'e2', to: 'e4', color: 'green' },
            { from: 'e2', to: 'd3', color: 'red' },
            { from: 'e2', to: 'f3', color: 'red' },
          ],
        },
      }, {
        title: 'Moving forward',
        text: 'A pawn moves one square forward. From its starting square it can move two if both squares are empty. Watch White move from e2 to e4.',
        annotations: { squares: { e4: 'green' }, arrows: [{ from: 'e2', to: 'e4', color: 'green' }] },
      }],
    },
    {
      uci: 'd7d5',
      objective: 'Move Black’s pawn on d7 forward two squares.',
      hint: 'Move the black pawn from d7 to d5.',
      explanations: [{
        title: 'Black moves the other way',
        text: 'White’s pawn on e4 can now advance only one square at a time. Black can take a first double step too, from d7 to d5. Pawns can’t move backward or jump over pieces.',
        annotations: { squares: { d5: 'green' }, arrows: [{ from: 'd7', to: 'd5', color: 'green' }] },
      }],
    },
    {
      uci: 'e4d5',
      objective: 'Use White’s pawn on e4 to capture the attacking pawn.',
      hint: 'Move the white pawn diagonally from e4 to d5.',
      explanations: [
        {
          title: 'Spot the threat',
          text: 'Black just moved from d7 to d5. Pawns attack one square diagonally forward, so the black pawn on d5 threatens White’s pawn on e4.',
          annotations: { squares: { e4: 'red' }, arrows: [{ from: 'd5', to: 'e4', color: 'red' }] },
        },
        {
          title: 'Capture diagonally',
          text: 'It’s White’s turn. The pawn on e4 attacks d5 in return. White can capture the black pawn by moving diagonally onto its square.',
          annotations: { squares: { d5: 'red' }, arrows: [{ from: 'e4', to: 'd5', color: 'red' }] },
        },
      ],
    },
  ],
  conclusion: 'White captured from e4 to d5. In exd5, the e tells you the pawn’s starting file, the x means capture and d5 is the destination. A pawn cannot capture straight ahead.',
}
