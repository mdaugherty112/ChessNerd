import type { SectionLesson, Demonstration } from '../lesson'
import { section, exercise, question, marks } from '../examples'
import { startingPosition } from '../../chess/rules'

const checked = 'k3r3/8/8/8/8/8/8/4K3 w - - 0 1'
const capture = 'k3r3/8/8/1B6/8/8/8/4K3 w - - 0 1'
const block = 'k3r3/8/8/8/8/2B5/8/4K3 w - - 0 1'
const double = 'k3r3/8/8/8/1b6/8/8/4K3 w - - 0 1'
export const check: SectionLesson = {
  title: 'Check',
  sections: [
    section('Recognize check', checked, 'e1d1', 'The rook attacks the king down the e-file. White must answer the check immediately by moving to a safe square, capturing the attacker or blocking the attack.', 'The king escapes to d1.', marks('e8','e1','red')),
    section('Capture the attacker', capture, 'b5e8', 'The bishop can remove the checking rook. The king must be safe after the capture.', 'The check is gone.', marks('b5','e8','red')),
    section('Block the attack', block, 'c3e5', 'A bishop can interpose on e5, cutting off the rook. A knight or adjacent attack cannot be blocked in this way.', 'The bishop shields the king.', marks('c3','e5')),
    section('Double check', double, 'e1d1', 'Two pieces attack e1 at once. Only a king move can answer double check. Moving into another attacked square is illegal.', 'The king escapes both attacks.', { arrows: [{ from: 'e8', to: 'e1', color: 'red' }, { from: 'b4', to: 'e1', color: 'red' }] }),
  ],
  exercises: [
    exercise(checked, 'Move the king to safety.', ['e1d1','e1d2','e1f1','e1f2'], 'Leave the e-file.', 'Your king is safe.'),
    exercise(capture, 'Capture the checking rook with the bishop.', ['b5e8'], 'Follow the diagonal to e8.', 'The attacker is removed.'),
    exercise(block, 'Block the rook’s check with the bishop.', ['c3e5'], 'Interpose on the e-file; your king occupies e1.', 'The line of attack is blocked.'),
    exercise(double, 'Escape double check by moving the king.', ['e1d1','e1f1','e1f2'], 'Only the king can escape both threats.', 'Both checks are answered.'),
    question(checked, 'May the king move to e2?', ['Yes','No'], 'No', 'The rook also attacks e2.'),
  ],
}
const mate = '7k/8/5KQ1/8/8/8/8/8 w - - 0 1'
const mated = '7k/6Q1/5K2/8/8/8/8/8 b - - 1 1'
const stalemateStart = '8/k1P5/2K5/8/8/8/8/8 w - - 0 1'
const stalemated = '2Q5/k7/2K5/8/8/8/8/8 b - - 0 1'
export const checkmate: SectionLesson = {
  title: 'Checkmate',
  sections: [
    section('Deliver mate', mate, 'g6g7', 'White can check with Qg7#. The king on f6 protects g7. Black cannot capture the queen, block the adjacent check, or flee.', 'Checkmate ends the game. The king is attacked and has no legal move.', marks('g6','g7')),
    section('A check can be escaped', checked, 'e1f1', 'The rook checks the white king, but f1 is safe. A check with a legal reply is not checkmate.', 'The game continues.'),
  ],
  exercises: [
    exercise(mate, 'Deliver checkmate in one with the queen.', ['g6g7'], 'Place the queen next to the king, protected by your king.', 'Qg7# is mate.'),
    question(mated, 'What is the outcome?', ['Checkmate','Stalemate','Check only'], 'Checkmate', 'Black is in check with no legal escape.'),
    question(checked, 'Is this position checkmate?', ['Yes','No'], 'No', 'White has legal king moves.'),
  ],
}
export const stalemate: SectionLesson = {
  title: 'Stalemate',
  sections: [
    section('Accidental stalemate', stalemateStart, 'c7c8q', 'Promoting to a queen looks natural, but Black’s king on a7 is safe on its current square while every escape is covered.', 'Stalemate: no legal move and no check. The game is drawn.'),
    section('Avoid the trap', stalemateStart, 'c7c8r', 'Promote to a rook instead. The rook leaves Black legal king moves, avoiding immediate stalemate.', 'The game continues.'),
    section('Checkmate instead', mate, 'g6g7', 'A mating move must attack the king and remove all escapes. Contrast this with the previous stalemate.', 'Black is checkmated.'),
  ],
  exercises: [
    question(stalemated, 'Black has no legal moves. What is the result?', ['Checkmate','Stalemate'], 'Stalemate', 'The king is not in check.'),
    exercise(stalemateStart, 'Avoid stalemate by promoting to a rook.', ['c7c8r'], 'A rook leaves escape squares.', 'The game continues.'),
    question(mated, 'Why is this not stalemate?', ['The king is in check','White has a queen'], 'The king is in check', 'No legal escape plus check means mate.'),
  ],
}

const halfmove = (count: number) => '7k/8/8/8/8/8/8/R6K w - - ' + count + ' 80'
const repetition: Demonstration[] = Array.from({ length: 4 }, (_, cycle) => ['g1f3','g8f6','f3g1','f6g8'].map((uci, index): Demonstration => ({
  uci, explanations: [{ title: 'Repetition ' + (cycle + 1), text: index === 3
    ? cycle === 1 ? 'After this return the starting position has appeared three times. A correct draw claim is possible.'
      : cycle === 3 ? 'This return makes the fifth occurrence, an automatic draw.' : 'The knights return to their original squares.'
    : 'Repeat the knight maneuver. Identical piece placement, turn, castling rights and legal en passant availability matter.' }],
}))).flat()
const material = '7k/8/8/8/8/8/3b4/4K3 w - - 0 1'
export const draws: SectionLesson = {
  title: 'Other Draw Conditions',
  sections: [
    section('Dead position and insufficient material', material, 'e1d2', 'The king captures the bishop, leaving bare kings. No legal continuation can produce mate. This is a dead position. Some dead positions involve blocked pieces rather than a simple material count.', 'The game is automatically drawn under the Laws of Chess.'),
    { title: 'Threefold and fivefold repetition', startingFen: startingPosition, steps: repetition, conclusion: 'The fifth occurrence is automatic. A third occurrence permits a claim, including a declared move that would create it.' },
    section('50-move rule', halfmove(99), 'a1a2', 'The halfmove clock counts plies without a pawn move or capture. After this move it reaches 100: 50 moves by each side. A player may claim a draw, including by declaring a move that reaches the threshold.', 'The draw is claimable. A pawn move or capture resets the clock.'),
    section('75-move rule and agreement', halfmove(149), 'a1a2', 'After 150 halfmoves without a pawn move or capture the draw is automatic, unless the final move checkmates. Players can also agree a draw when competition rules allow it.', 'The 75-move threshold has been reached.'),
  ],
  exercises: [
    question('7k/8/8/8/8/8/3K4/8 b - - 0 1', 'Can either side ever deliver mate with bare kings?', ['Yes','No'], 'No', 'This is a dead position.'),
    question(startingPosition, 'The same position has occurred three times. What happens?', ['A draw may be claimed','The game automatically ends'], 'A draw may be claimed', 'Threefold repetition requires a correct claim.'),
    question(startingPosition, 'What if the position has occurred five times?', ['Automatic draw','Draw only by agreement'], 'Automatic draw', 'Fivefold repetition ends the game automatically.'),
    question(halfmove(100), 'The halfmove clock is 100. Which rule applies?', ['Claimable 50-move draw','Automatic 75-move draw'], 'Claimable 50-move draw', 'Both players have made 50 moves without a pawn move or capture.'),
    question(halfmove(150), 'The halfmove clock is 150 and there is no mate. What happens?', ['Automatic 75-move draw','Play must continue'], 'Automatic 75-move draw', 'The game ends automatically.'),
    question(startingPosition, 'When may players draw by agreement?', ['When both agree and competition rules permit','Whenever one player asks'], 'When both agree and competition rules permit', 'A draw offer needs acceptance.'),
  ],
}
