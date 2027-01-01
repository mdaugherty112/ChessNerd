import type { SectionLesson } from '../lesson'
import { section, exercise, question, marks } from '../examples'

const castle = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'
const blocked = '4k3/8/8/8/8/8/8/R3KB1R w KQ - 0 1'
const checked = '1k2r3/8/8/8/8/8/8/R3K2R w KQ - 0 1'
const through = '1k3r2/8/8/8/8/8/8/R3K2R w KQ - 0 1'
const into = '1k4r1/8/8/8/8/8/8/R3K2R w KQ - 0 1'
const rookAttacked = 'k6r/8/8/8/8/8/8/4K2R w K - 0 1'
const lost = '4k3/8/8/8/8/8/8/R3K2R w - - 0 1'
export const castling: SectionLesson = {
  title: 'Castling',
  sections: [
    section('Kingside castling', castle, 'e1g1', 'The green arrow shows the king moving two squares toward the h-file rook. The blue arrow shows the rook crossing to f1 in the same move. Both pieces must retain castling rights.', 'White has castled kingside.'),
    section('Queenside castling', castle, 'e1c1', 'The green king arrow travels two squares toward the a-file rook. The blue rook arrow ends on d1. All squares between them must be clear.', 'White has castled queenside.'),
    { title: 'Castling rights', startingFen: '1k6/8/8/8/8/8/8/R3K2R w KQ - 0 1', steps: [
      { uci: 'h1h2', explanations: [{ title: 'Moving a rook', text: 'Both white rights are initially available. Moving the h1 rook permanently forfeits kingside castling.' }] },
      { uci: 'b8b7', explanations: [{ title: 'Black replies', text: 'Black makes an ordinary king move.' }] },
      { uci: 'h2h1', explanations: [{ title: 'Return the rook', text: 'The rook returns home, but its kingside right is gone. Queenside is still available.' }] },
      { uci: 'b7b8', explanations: [{ title: 'Black returns', text: 'The original piece arrangement is restored.' }] },
      { uci: 'e1f1', explanations: [{ title: 'Moving the king', text: 'A king move forfeits both castling rights.' }] },
      { uci: 'b8b7', explanations: [{ title: 'Black replies', text: 'The king can return to e1 on White’s next turn.' }] },
      { uci: 'f1e1', explanations: [{ title: 'Return the king', text: 'Neither right is restored. Castling rights depend on the game history.' }] },
    ], conclusion: 'White now has no castling rights, even with the original rook and king placement.' },
    section('Obstacles', blocked, 'f1g2', 'The bishop blocks kingside castling. Move it away first; castling still depends on the opponent’s reply.', 'The path is cleared.', marks('f1','g2')),
    section('Check', checked, 'e1d1', 'You cannot castle out of check. The rook on e8 attacks the king on e1.', 'White escapes by moving the king.', marks('e8','e1','red')),
    section('Attacked crossing square', through, 'e1c1', 'The king cannot cross f1 because it is attacked. Queenside castling is legal here.', 'The king crosses d1 to c1 safely.', marks('f8','f1','red')),
    section('Attacked destination', into, 'e1c1', 'The rook attacks g1, so kingside castling is forbidden. Queenside remains available.', 'The safe side is queenside.', marks('g8','g1','red')),
    section('Attacked rook', rookAttacked, 'e1g1', 'The h1 rook is attacked, but e1, f1 and g1 are safe. An attacked rook does not itself prevent castling.', 'Castling remains legal.', marks('h8','h1','red')),
    section('Black castles kingside', castle.replace(' w ', ' b '), 'e8g8', 'Black moves the king to g8 (green) and the rook to f8 (blue). Both pieces move in one turn.', 'Black has castled kingside.'),
    section('Black castles queenside', castle.replace(' w ', ' b '), 'e8c8', 'Black moves the king to c8 (green) and the rook to d8 (blue).', 'Black has castled queenside.'),
  ],
  exercises: [
    exercise(castle, 'Castle kingside.', ['e1g1'], 'Move the king to g1.', 'The rook moves automatically.'),
    exercise(castle, 'Castle queenside.', ['e1c1'], 'Move the king to c1.', 'The rook lands on d1.'),
    question(lost, 'Can White castle?', ['Yes', 'No'], 'No', 'The castling rights are absent even though the pieces are home.'),
    question(blocked, 'Why is kingside castling prohibited?', ['Blocked path', 'The rook is in check'], 'Blocked path', 'The bishop occupies f1.'),
    question(checked, 'Can White castle to escape check?', ['Yes', 'No'], 'No', 'A king in check cannot castle.'),
    question(through, 'Which side is safe for castling?', ['Kingside', 'Queenside'], 'Queenside', 'The f1 crossing square is attacked.'),
    question(into, 'Why is O-O prohibited?', ['g1 is attacked', 'The king is on the wrong rank'], 'g1 is attacked', 'The destination must be safe.'),
    exercise(rookAttacked, 'Castle even though your rook is attacked.', ['e1g1'], 'The king’s route is safe.', 'An attack on the rook alone does not forbid castling.'),
    exercise(castle.replace(' w ', ' b '), 'Castle kingside as Black.', ['e8g8'], 'Move the king to g8.', 'Black castles kingside.'),
    exercise(castle.replace(' w ', ' b '), 'Castle queenside as Black.', ['e8c8'], 'Move the king to c8.', 'Black castles queenside.'),
  ],
}

const whiteAdvance = '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1'
const blackAdvance = '4k3/8/8/8/3p4/8/4P3/4K3 w - - 0 1'
const whiteEP = '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2'
const blackEP = '4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1'
const expired = '4k3/8/8/3pP3/8/8/8/4K3 w - - 2 3'
const pinned = 'k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 2'
export const enPassant: SectionLesson = {
  title: 'En Passant',
  sections: [
    { title: 'White captures en passant', startingFen: whiteAdvance, steps: [
      { uci: 'd7d5', explanations: [{ title: 'Two-square advance', text: 'Black advances from d7 to d5 alongside the white pawn on e5.', annotations: marks('d7','d5') }] },
      { uci: 'e5d6', explanations: [{ title: 'Capture the passing pawn', text: 'White may capture on d6 immediately. The pawn on d5 is removed even though d6 was empty.', annotations: { arrows: [{ from: 'e5', to: 'd6', color: 'green' }], squares: { d6: 'green', d5: 'red' } } }] },
    ], conclusion: 'White lands on d6 and the black pawn disappears from d5.' },
    { title: 'Black captures en passant', startingFen: blackAdvance, steps: [
      { uci: 'e2e4', explanations: [{ title: 'White advances', text: 'The white pawn moves two squares next to Black’s d4 pawn.', annotations: marks('e2','e4') }] },
      { uci: 'd4e3', explanations: [{ title: 'Capture in the opposite direction', text: 'Black can capture immediately on e3, removing e4.', annotations: marks('d4','e3') }] },
    ], conclusion: 'The rule works for either color.' },
    { title: 'Opportunity expires', startingFen: whiteAdvance, steps: [
      { uci: 'd7d5', explanations: [{ title: 'Capture is available', text: 'Black advances two squares; White has a one-move opportunity on d6.' }] },
      { uci: 'e1f1', explanations: [{ title: 'White chooses another move', text: 'White chooses to move the king instead. The en passant right expires.' }] },
      { uci: 'e8f8', explanations: [{ title: 'Black replies', text: 'The pawn arrangement has not changed, but the special capture is no longer legal.' }] },
      { uci: 'e5e6', explanations: [{ title: 'Too late to capture', text: 'The pawn may advance normally. It can no longer capture the pawn on d5 en passant.' }] },
    ], conclusion: 'The special capture is available only immediately after the two-square advance.' },
    section('King safety', pinned, 'e5e6', 'Capturing on d6 would expose the white king to the rook along the e-file. En passant must obey king safety too.', 'The pawn stays on the e-file.', marks('e8','e1','red')),
  ],
  exercises: [
    exercise(whiteEP, 'Capture en passant as White.', ['e5d6'], 'Move to the square behind the pawn.', 'The captured pawn was on d5.'),
    exercise(blackEP, 'Capture en passant as Black.', ['d4e3'], 'Move diagonally to e3.', 'The captured pawn was on e4.'),
    question(expired, 'Can White capture en passant now?', ['Yes', 'No'], 'No', 'The immediate opportunity has expired.'),
    question(pinned, 'Why is e5xd6 illegal?', ['It exposes the king', 'En passant is only for Black'], 'It exposes the king', 'The e-file would open to the rook.'),
  ],
}

const promote = '7k/P7/8/8/8/8/8/7K w - - 0 1'
const capture = '1r5k/P7/8/8/8/8/8/7K w - - 0 1'
const fork = '8/4P1k1/5q2/8/8/8/K7/8 w - - 0 1'
const avoidStalemate = '8/k1P5/2K5/8/8/8/8/8 w - - 0 1'
export const promotion: SectionLesson = {
  title: 'Promotion',
  sections: [
    section('Choose a new piece', promote, 'a7a8q', 'On reaching the last rank, a pawn must become a queen, rook, bishop or knight of its color. A queen is often useful, but the choice belongs to the player.', 'The pawn becomes a queen.', marks('a7','a8')),
    section('Capture and promote', capture, 'a7b8r', 'A pawn can capture onto the last rank and promote in the same move. Here choose a rook.', 'The black rook is captured and replaced by a white rook.', marks('a7','b8','red')),
    section('Bishop underpromotion', promote, 'a7a8b', 'Selecting a bishop, rook or knight is called underpromotion. The promotion dialog offers all four pieces.', 'A bishop now occupies a8.'),
    section('Knight fork', fork, 'e7e8n', 'A knight on e8 attacks both the black king on g7 and the queen on f6. The king must respond to check while the queen is attacked.', 'The knight gives check.'),
    section('Avoid stalemate', avoidStalemate, 'c7c8r', 'A queen on c8 leaves Black with no legal move and no check. A rook leaves escape squares, so the game continues.', 'The rook avoids immediate stalemate.'),
  ],
  exercises: [
    exercise(promote, 'Promote to a queen.', ['a7a8q'], 'Select the queen in the promotion dialog.', 'The queen replaces the pawn.'),
    exercise(capture, 'Capture the rook and promote to a rook.', ['a7b8r'], 'Capture on b8 and choose rook.', 'Capture and promotion are one move.'),
    exercise(promote, 'Choose a bishop or knight underpromotion.', ['a7a8b','a7a8n'], 'Choose either minor piece.', 'Both choices are legal underpromotions.'),
    exercise(avoidStalemate, 'Promote to a rook to avoid stalemate.', ['c7c8r'], 'A queen would cover every escape square.', 'The rook keeps the game going.'),
    exercise(fork, 'Promote to a knight with check.', ['e7e8n'], 'The knight attacks g7 from e8.', 'The knight gives check immediately.'),
  ],
}
