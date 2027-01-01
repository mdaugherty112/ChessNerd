import type { SectionLesson, Demonstration, TeachingSection, Exercise } from '../lesson'
import { section, exercise, question, marks, authoredMoveMarks } from '../examples'
import { start, play } from '../../chess/session'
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
  ].map(item => ({ ...item, kingSafety: 'before' as const })) as SectionLesson['sections'],
  exercises: [
    exercise(checked, 'Move the king to safety.', ['e1d1','e1d2','e1f1','e1f2'], 'Leave the e-file.', 'Your king is safe.'),
    exercise(capture, 'Capture the checking rook with the bishop.', ['b5e8'], 'Follow the diagonal to e8.', 'The attacker is removed.'),
    exercise(block, 'Block the rook’s check with the bishop.', ['c3e5'], 'Interpose on the e-file; your king occupies e1.', 'The line of attack is blocked.'),
    exercise(double, 'Escape double check by moving the king.', ['e1d1','e1f1','e1f2'], 'Only the king can escape both threats.', 'Both checks are answered.'),
    question(checked, 'May the king move to e2?', ['Yes','No'], 'No', 'The rook also attacks e2.'),
  ].map(item => ({ ...item, kingSafety: 'hint' as const })) as SectionLesson['exercises'],
}
const mate = '7k/8/5KQ1/8/8/8/8/8 w - - 0 1'
const stalemateStart = '8/k1P5/2K5/8/8/8/8/8 w - - 0 1'
const stalemated = '2Q5/k7/2K5/8/8/8/8/8 b - - 0 1'
const comparison = 'k7/2Q5/2K5/8/8/8/8/8 w - - 0 1'

function kingOutcomeSection(title: string, fen: string, uci: string, explanation: string, conclusion: string): TeachingSection {
  return { ...section(title, fen, uci, explanation, conclusion, authoredMoveMarks(fen, uci)), kingSafety: 'after' }
}

function mateExercise(fen: string, objective: string, uci: string, hint: string, success: string): Exercise {
  return { ...exercise(fen, objective, [uci], hint, success), kingSafety: 'result' }
}

function scholarsMate(): TeachingSection {
  const moves = [
    ['e2e4', 'Open the diagonal', 'Control the center and free the queen and bishop.'],
    ['e7e5', 'Black opens the center', 'Black replies with a natural central pawn move.'],
    ['f1c4', 'Bishop targets f7', 'The bishop eyes f7, a pawn initially guarded only by the king.'],
    ['b8c6', 'Black develops', 'The knight develops but does not address the pressure on f7.'],
    ['d1h5', 'Queen joins the attack', 'The queen attacks f7 along the diagonal. The bishop supports the target.'],
    ['g8f6', 'Black overlooks the threat', 'Nf6 attacks the queen, but White can win immediately. Black could instead defend f7, for example with g6.'],
    ['h5f7', 'Scholar’s mate', 'Qxf7# captures with check. The bishop protects the queen, and the king has no legal escape.'],
  ]
  let session = start(startingPosition)
  const steps: Demonstration[] = moves.map(([uci, title, text]) => {
    const step: Demonstration = { uci, explanations: [{ title, text, annotations: authoredMoveMarks(session.position.fen, uci) }] }
    session = play(session, uci)
    return step
  })
  return { title: 'Scholar’s mate', startingFen: startingPosition, steps, kingSafety: 'after',
    conclusion: 'The bishop guards f7, the queen checks e8 and covers e7, and Black’s own pieces occupy the remaining adjacent squares. The adjacent check cannot be blocked. Black has no legal reply. Recognize the threat rather than expecting this opening trick to work against accurate defense.' }
}

export const checkmate: SectionLesson = {
  title: 'Checkmate',
  sections: [
    kingOutcomeSection('Back-rank mate', '6k1/5ppp/8/8/8/8/8/R6K w - - 0 1', 'a1a8',
      'The rook can reach the eighth rank. Black’s own pawns seal f7, g7 and h7, leaving the king trapped on the back rank.',
      'Ra8# controls the entire eighth rank, including f8 and h8. The pawns occupy all three squares below the king. Black cannot capture the distant rook or interpose a piece.'),
    kingOutcomeSection('Ladder mate with two rooks', '7k/R7/8/8/8/8/8/1R5K w - - 0 1', 'b1b8',
      'The rook on a7 creates a barrier along the seventh rank. The other rook climbs to the eighth rank to deliver mate.',
      'Rb8# checks along the eighth rank, while the a7 rook controls g7 and h7. Neither rook can be captured or blocked by Black.'),
    kingOutcomeSection('Queen and king mate', mate, 'g6g7',
      'The queen can move to g7 with support from the king on f6. The attacking king protects the queen.',
      'Qg7# checks h8. The queen covers g8 and h7, and the king on f6 protects g7 from capture. An adjacent check cannot be blocked.'),
    kingOutcomeSection('Rook and king mate', '7k/8/6K1/8/8/8/8/R7 w - - 0 1', 'a1a8',
      'The white king on g6 controls both nearby seventh-rank escapes. The rook can seal the back rank.',
      'Ra8# checks along the eighth rank and controls g8. The white king controls g7 and h7. The distant rook cannot be captured or blocked by the lone king.'),
    kingOutcomeSection('Smothered mate', '6rk/6pp/7N/8/8/8/8/K7 w - - 0 1', 'h6f7',
      'The knight jumps to f7, checking the king on h8. Black’s own rook and pawns occupy every adjacent square.',
      'Nf7# cannot be blocked because a knight jumps. No black piece can capture f7, and the king has no escape because its own pieces occupy g8, g7 and h7.'),
    scholarsMate(),
  ],
  exercises: [
    mateExercise('r6k/8/8/8/8/8/5PPP/6K1 b - - 0 1', 'As Black, deliver back-rank mate with the rook on a8.', 'a8a1', 'Use the first rank. White’s pawns trap the king.', 'Ra1# is back-rank mate.'),
    mateExercise('k7/7R/8/8/8/8/8/6RK w - - 0 1', 'Use the g1 rook to deliver ladder mate.', 'g1g8', 'The h7 rook controls the seventh rank.', 'Rg8# seals the eighth rank.'),
    mateExercise('k7/8/1QK5/8/8/8/8/8 w - - 0 1', 'Mate with the supported queen on the seventh rank.', 'b6b7', 'The king on c6 protects b7.', 'Qb7# is queen and king mate.'),
    mateExercise('7r/8/8/8/8/1k6/8/K7 b - - 0 1', 'Deliver mate with Black’s rook and king.', 'h8h1', 'The black king controls the second-rank escape squares.', 'Rh1# is rook and king mate.'),
    mateExercise('7k/8/8/8/8/n7/PP6/KR6 b - - 0 1', 'As Black, deliver smothered mate with the knight.', 'a3c2', 'The white king is boxed in by its own pieces.', 'Nc2# cannot be blocked.'),
    mateExercise('r1bqkbnr/1ppp1ppp/p1n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4', 'Deliver Scholar’s mate from this different queen position.', 'f3f7', 'The queen and bishop both attack f7.', 'Qxf7# is Scholar’s mate.'),
  ],
}
export const stalemate: SectionLesson = {
  title: 'Stalemate',
  sections: [
    kingOutcomeSection('Accidental stalemate', stalemateStart, 'c7c8q', 'Promoting to a queen looks natural, but Black’s king on a7 is safe on its current square while every escape is covered.', 'Stalemate: Black has no legal move and no check, so the game is drawn. The queen covers a8, b8, b7 and a6; the white king covers b6 and b7.'),
    kingOutcomeSection('Avoid the trap', stalemateStart, 'c7c8r', 'Return to the same position and promote to a rook instead. A rook does not control the diagonal squares that the queen covered.', 'The game continues. Black can move to a6. The green squares identify every legal king escape.'),
    kingOutcomeSection('Compare stalemate with mate', comparison, 'c7b6', 'The queen can move to b6, covering a7, b7 and b8 without attacking the king on a8.', 'Qb6 is stalemate. Black has no legal move but the king is safe on a8.'),
    kingOutcomeSection('Same position, different outcome', comparison, 'c7b7', 'Return to the same position. Moving the queen one square higher to b7 checks a8, and the king on c6 protects the queen.', 'Qb7# is checkmate. The same escape squares are unavailable, but now the king is actually in check and cannot capture the protected queen or block the adjacent attack.'),
  ],
  exercises: [
    { ...question(stalemated, 'Black has no legal moves. What is the result?', ['Checkmate','Stalemate'], 'Stalemate', 'The king is not in check.'), kingSafety: 'both' },
    { ...exercise(stalemateStart, 'Avoid stalemate by promoting to a rook.', ['c7c8r'], 'A rook leaves escape squares.', 'The game continues.'), kingSafety: 'result' },
    { ...question('k7/1Q6/2K5/8/8/8/8/8 b - - 1 1', 'Why is this not stalemate?', ['The king is in check','White has a queen'], 'The king is in check', 'No legal escape plus check means mate.'), kingSafety: 'both' },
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
