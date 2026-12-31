import { startingPosition, type Square } from '../../chess/rules'

type LessonStep = {
  uci: string
  prompt: string
  explanation: string
  annotations?: { green?: Square[], red?: Square[], arrows?: [Square, Square][] }
}

export const pawn = {
  title: 'Pawn',
  startingFen: startingPosition,
  intro: 'A pawn moves one square forward. From its starting square it can move two if both squares are empty. It cannot move backward or jump over a piece.',
  steps: [
    {
      uci: 'e2e4',
      prompt: 'Move the white pawn from e2 to e4.',
      explanation: 'White advanced two squares. The pawn on e4 can now move only one square straight ahead, and only if e5 is empty.',
    },
    {
      uci: 'd7d5',
      prompt: 'Now move the black pawn from d7 to d5.',
      explanation: 'Black moves in the opposite direction. The pawn on d5 is now diagonally ahead of the white pawn. Pawns capture one square diagonally forward.',
    },
    {
      uci: 'e4d5',
      prompt: 'Capture the black pawn on d5 with the pawn on e4.',
      explanation: 'The white pawn moved from the e-file to capture on d5. In exd5, the x means capture. A pawn cannot capture straight ahead.',
    },
  ] satisfies LessonStep[],
}
