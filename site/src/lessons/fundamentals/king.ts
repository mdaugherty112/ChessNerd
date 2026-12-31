import type { SectionLesson } from '../lesson'

export const king: SectionLesson = {
  title: 'King',
  sections: [
    {
      title: 'One square in any direction',
      startingFen: '7k/8/8/8/3K4/8/8/8 w - - 0 1',
      steps: [{
        uci: 'd4e5',
        explanations: [
          {
            title: 'Step to a neighbor',
            text: 'The king can move one square in any direction: horizontally, vertically or diagonally, provided the destination is safe. Longer moves belong to other pieces.',
            annotations: {
              squares: { c3: 'green', c4: 'green', c5: 'green', d3: 'green', d5: 'green', e3: 'green', e4: 'green', e5: 'green' },
              arrows: [
                { from: 'd4', to: 'c4', color: 'green' },
                { from: 'd4', to: 'd5', color: 'green' },
                { from: 'd4', to: 'e5', color: 'green' },
              ],
            },
          },
        ],
      }],
      conclusion: 'The king stepped diagonally to e5. Its normal movement is limited to a single square.',
    },
    {
      title: 'Capturing',
      startingFen: 'k7/8/8/8/4Kp2/8/8/8 w - - 0 1',
      steps: [{
        uci: 'e4f4',
        explanations: [
          {
            title: 'Capture a nearby opponent',
            text: 'The black pawn on f4 is next to the white king and is undefended. The king may capture an adjacent opposing piece if the destination is safe.',
            annotations: { squares: { f4: 'red' }, arrows: [{ from: 'e4', to: 'f4', color: 'red' }] },
          },
        ],
      }],
      conclusion: 'The king captured the pawn on f4 and remains safe.',
    },
    {
      title: 'Attacked squares',
      startingFen: '4r2k/8/8/8/3K4/8/8/8 w - - 0 1',
      steps: [{
        uci: 'd4c4',
        explanations: [
          {
            title: 'Avoid the attacked file',
            text: 'The black rook attacks the e-file. Although e4 is one square away, the white king cannot enter it. The neighboring e3 and e5 squares are also attacked.',
            annotations: { squares: { e4: 'red' }, arrows: [{ from: 'e8', to: 'e4', color: 'red' }] },
          },
          {
            title: 'Choose a safe step',
            text: 'White can step sideways to c4, away from the rook’s attack.',
            annotations: { squares: { c4: 'green' }, arrows: [{ from: 'd4', to: 'c4', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The king moved safely to c4. A king may never move into check.',
    },
    {
      title: 'Protected pieces and opposing kings',
      startingFen: '8/8/8/8/3Kpk2/8/8/8 w - - 0 1',
      steps: [{
        uci: 'd4d5',
        explanations: [
          {
            title: 'A protected pawn is unsafe',
            text: 'Black’s king on f4 protects the pawn on e4. White’s king cannot capture that pawn, because it would land on a square attacked by Black’s king.',
            annotations: { squares: { e4: 'red' }, arrows: [{ from: 'f4', to: 'e4', color: 'red' }] },
          },
          {
            title: 'Keep the kings apart',
            text: 'The kings also cannot stand next to each other, even diagonally. The step to d5 keeps White’s king out of Black’s reach.',
            annotations: { squares: { d5: 'green' }, arrows: [{ from: 'd4', to: 'd5', color: 'green' }] },
          },
        ],
      }],
      conclusion: 'The king moved safely to d5. A king must stay out of the opposing king’s reach and cannot capture a defended piece.',
    },
  ],
  exercises: [
    {
      startingFen: '7k/8/8/3K4/8/8/8/8 w - - 0 1',
      objective: 'Move White’s king to any adjacent square on rank 6.',
      acceptedMoves: ['d5c6', 'd5d6', 'd5e6'],
      hint: 'All three nearby squares on rank 6 are safe.',
      annotations: {
        squares: { c6: 'green', d6: 'green', e6: 'green' },
        arrows: [
          { from: 'd5', to: 'c6', color: 'green' },
          { from: 'd5', to: 'd6', color: 'green' },
          { from: 'd5', to: 'e6', color: 'green' },
        ],
      },
      success: 'A king can step forward or diagonally forward one square.',
    },
    {
      startingFen: '7k/8/8/8/2pKp3/8/8/8 w - - 0 1',
      objective: 'Capture either undefended pawn next to White’s king.',
      acceptedMoves: ['d4c4', 'd4e4'],
      hint: 'Both adjacent pawns can be captured safely.',
      annotations: { squares: { c4: 'red', e4: 'red' }, arrows: [{ from: 'd4', to: 'c4', color: 'red' }, { from: 'd4', to: 'e4', color: 'red' }] },
      success: 'A king may capture either adjacent opponent when the landing square is safe.',
    },
    {
      startingFen: '2r4k/8/8/3K4/8/8/8/8 w - - 0 1',
      objective: 'Move White’s king safely to rank 6.',
      acceptedMoves: ['d5d6', 'd5e6'],
      hint: 'The rook attacks c6. Choose d6 or e6.',
      annotations: {
        squares: { c6: 'red', d6: 'green', e6: 'green' },
        arrows: [
          { from: 'c8', to: 'c6', color: 'red' },
          { from: 'd5', to: 'd6', color: 'green' },
          { from: 'd5', to: 'e6', color: 'green' },
        ],
      },
      success: 'The king cannot enter c6 because the rook attacks that square.',
    },
    {
      startingFen: '8/8/8/8/4Kpk1/8/8/8 w - - 0 1',
      objective: 'Move White’s king to a safe square on the same rank.',
      acceptedMoves: ['e4d4'],
      hint: 'Black’s king protects f4. Move away to d4.',
      annotations: { squares: { f4: 'red', d4: 'green' }, arrows: [{ from: 'g4', to: 'f4', color: 'red' }, { from: 'e4', to: 'd4', color: 'green' }] },
      success: 'Capturing the defended pawn would put White’s king adjacent to Black’s king.',
    },
    {
      startingFen: '8/8/8/4k3/8/4K3/8/8 b - - 0 1',
      objective: 'Move Black’s king one square sideways, staying on rank 5.',
      acceptedMoves: ['e5d5', 'e5f5'],
      hint: 'Both sideways squares keep the kings separated.',
      annotations: { squares: { d5: 'green', f5: 'green' }, arrows: [{ from: 'e5', to: 'd5', color: 'green' }, { from: 'e5', to: 'f5', color: 'green' }] },
      success: 'Kings can move sideways, but cannot move onto a square next to the other king.',
    },
  ],
}
