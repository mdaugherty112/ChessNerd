import { studyFen } from '../../chess/studyFen'
import { lesson, teach, move, recognize, glossarySection, attack, support } from './helpers'

export const fork = lesson('fork', [
  glossarySection('fork', 0, 'Knight fork', 'A fork attacks several targets with one piece. Ne6 attacks c7 and f8 at once.', 'The queen and rook are both under attack. Black may save one with a forcing move, so calculate the replies.'),
  glossarySection('fork', 1, 'Pawn fork', 'The pawn can advance to e5, attacking the knight and bishop on adjacent diagonals.', 'Even a pawn can create two simultaneous threats.'),
  teach('Royal fork', 'Ka1 kh8 Ne5 qe7', [
    ['e5g6','Ng6+ attacks the king and queen. A fork involving the king and queen is called a royal fork.'],
    ['h8g8','The king moves away. The queen remains attacked.'],
    ['g6e7','Capture the queen while the chance is available.'],
  ], 'The forcing check gave White time to capture the queen.'),
  teach('Queen fork', 'Kb1 kh8 Qd2 ra5 bf7', [['d2d5','Use the queen’s rank and diagonal to threaten the rook and bishop.']],
    'The queen attacks a5 and f7, but it may be attacked in return. Check for forcing defensive moves.', attack('d5a5 d5f7')),
  teach('Rook fork and counterplay', 'Ka1 kh8 Ra4 qc6 nf4', [['a4c4','Rc4 attacks the queen on c6 and the knight on f4.']],
    'Both pieces are attacked, but Qxc4 is available. A fork is a pattern; a profitable combination also requires calculation.', attack('c4c6 c4f4')),
  teach('Bishop fork', 'Kb1 kh8 Bc1 qe5 rh6 Pg3', [['c1f4','Bf4 attacks the queen on e5 and the rook on h6. The g3-pawn supports f4.']],
    'A bishop forks along diagonals of its own color.', attack('f4e5 f4h6')),
  teach('King fork', 'Kd3 kh8 nc5 ne5', [['d3d4','The white king currently faces two knight checks. Kd4 escapes and attacks both knights.']],
    'The king may fork adjacent pieces only when the destination is safe.', attack('d4c5 d4e5')),
], [
  recognize('Ka1 kh8 Nc5 qd7 re6', 'Which tactic does the knight demonstrate?', ['Fork','Pin','Skewer'], 'Fork', 'The knight simultaneously attacks d7 and e6.'),
  move('Ka1 ke8 Nd5 qh7', 'Fork the king and queen with a check.', ['d5f6'], 'Look for a knight jump that attacks both e8 and h7.', 'Nf6+ is a royal fork.'),
  move('Kh1 kh8 Pd4 nc6 be6', 'Advance the pawn to fork both minor pieces.', ['d4d5'], 'A pawn attacks diagonally one rank ahead.', 'd5 attacks both c6 and e6.'),
  move('Ka1 kh8 Qb2 re5 bc5 Pe3', 'Use the queen to attack both black pieces from d4.', ['b2d4'], 'Connect the two diagonals on d4.', 'The queen attacks c5 and e5. Calculate the possible recaptures.'),
  recognize('Ka1 kh8 Rc4 qc6 nf4', 'Why might this rook fork fail to win material?', ['The queen can capture the rook','The rook attacks only one piece','The knight is pinned'], 'The queen can capture the rook', 'The defender can eliminate the fork with Qxc4.'),
])

export const pin = lesson('pin', [
  teach('Absolute rook pin', 'Ka1 ke8 ne7 Rh1', [['h1e1','Re1 lines up the knight in front of its king. Moving the knight would expose check.']],
    'An absolute pin restricts legal moves.', attack('e1e7')),
  teach('Bishop pin', 'Ka1 ke8 nc6 Bf1', [['f1b5','The bishop pins the knight on c6 along the b5–e8 diagonal.']],
    'The king behind the knight makes the pin absolute.', attack('b5c6')),
  teach('Relative pin', 'Kh1 kh8 qf7 ne6 Bd3', [['d3c4','Bc4 attacks the knight on e6, behind which sits the queen on f7.']],
    'A relative pin can be broken legally. The knight may move if the tactical consequences are worth it.', attack('c4e6')),
  teach('Queen pin', 'Kh1 kg8 ne6 qf7 Qc2', [['c2c4','The queen creates a pin along c4–d5–e6–f7.']],
    'The knight shields the queen, so the pin is relative. A queen can pin along a file, rank or diagonal.', attack('c4e6')),
  teach('Move along the pin line', 'Ka1 ke8 re7 Re1', [['e7e5','Black’s rook can slide along the e-file, keeping the king shielded.'], ['e1e5','White can capture the pinned rook.']],
    'An absolutely pinned piece may still move on the pin line if the king remains safe.', undefined, 'b'),
], [
  move('Ka1 ke8 ne7 Rb1', 'Pin the knight to the king with the rook.', ['b1e1'], 'Align the rook on the e-file.', 'Re1 establishes an absolute pin.'),
  recognize('Kh1 kh8 Qb2 nc3 qd4', 'What type of pin is the knight under?', ['Absolute pin','Relative pin','No pin'], 'Relative pin', 'The queen behind the knight is valuable but is not the king.'),
  move('Kh1 kd8 rd6 Rd1', 'As Black, move the pinned rook along the pin line without capturing.', ['d6d2','d6d3','d6d4','d6d5','d6d7'], 'Remain on the d-file.', 'The rook continues shielding its king.', 'b'),
  move('Ka1 kd8 nc7 Be3', 'Create a bishop pin against the king on d8.', ['e3b6'], 'Line up behind c7 on the a5–d8 diagonal.', 'Bb6 pins the knight to the king.'),
])

const comparison = teach('Pin or skewer?', 'Kh1 ke5 re7 Re1', [['e5d5','Compare the valuable front piece in the current position with the knight in the comparison board. In a skewer, the king is in front.', attack('e1e5')]],
  'The king leaves the checking line and exposes the rear rook.', attack('e1e7'), 'b')
comparison.steps[0].explanations[0].comparison = { fen: studyFen('Kh1 ke7 ne5 Re1'),
  caption: 'Absolute pin: the knight shields the king behind it.', annotations: attack('e1e5') }
export const skewer = lesson('skewer', [
  teach('Rook skewer', 'Kh1 ke5 re7 Ra1', [
    ['a1e1','The rook attacks the king on e5, with a second rook behind it on e7.'],
    ['e5d5','The king leaves the e-file.'],
    ['e1e7','Capture the rook now that the line is open.'],
  ], 'The front target was more valuable than the rear target.'),
  teach('Bishop skewer', 'Ka1 ke6 qf7 Bc6 Pc4', [
    ['c6d5','Bd5+ attacks the king in front of the queen. c4 protects the bishop.'],
    ['e6d6','The king leaves the diagonal.'],
    ['d5f7','The bishop captures the exposed queen.'],
  ], 'The queen on f7 was exposed after the king moved.'),
  teach('Queen skewer', 'Ka1 kd6 rd8 Qg2', [
    ['g2d2','Qd2+ attacks the king along the d-file.'],
    ['d6c6','The king leaves the file.'],
    ['d2d8','The queen captures the exposed rook.'],
  ], 'A queen can skewer along any open rank, file or diagonal.'),
  comparison,
], [
  recognize('Kh1 kd5 rd7 Rd1', 'What concept is shown by the d-file?', ['Skewer','Absolute pin','Fork'], 'Skewer', 'The king is in front of the rook, so this is a skewer.', 'b'),
  move('Kh1 kd5 rd7 Ra1', 'Create a rook skewer against king and rook.', ['a1d1'], 'Find the file containing both black pieces.', 'Rd1+ attacks the king in front of the rook.'),
  move('Kh1 kf6 qg7 Bc7 Pd4', 'Move the bishop to e5 to skewer the king and queen.', ['c7e5'], 'Aim along e5–f6–g7.', 'Be5+ skewers the king and queen.'),
  move('Ka1 kc5 rc8 Qh2', 'Skewer the king and rook with your queen on the c-file.', ['h2c2'], 'Aim up the c-file.', 'Qc2+ creates the line attack.'),
])

export const doubleAttack = lesson('double-attack', [
  glossarySection('double-attack', 0, 'One attacking piece', 'Ne6 creates two simultaneous material threats. A fork is one kind of double attack.', 'A fork uses one piece to threaten two targets.'),
  teach('Two attacking pieces', 'Kh1 kh8 Re1 Ne4 qe7 rb7', [['e4d6','Nd6 uncovers a rook attack on e7 and attacks the rook on b7.']],
    'Two separate attackers make the threats. This double attack comes from a discovered attack.', { arrows: [...attack('e1e7').arrows!, ...support('d6b7').arrows!] }),
  teach('Mate and material', 'Kf6 kh8 Qc1 ra5', [['c1g5','Qg5 attacks the rook on a5 and threatens Qg7#, supported by the white king.']],
    'Double attacks can combine a mating threat and a material threat. Check for forcing defenses.', attack('g5a5 g5g7')),
], [
  recognize('Kh1 kh8 Re1 Nd6 qe7 rb7', 'What creates the two threats?', ['The rook and knight','Only the knight','Only the king'], 'The rook and knight', 'The rook attacks e7 and the knight attacks b7.'),
  move('Kh1 kg8 Rd1 Nd4 qd7 ra7', 'Move the knight to uncover the rook attack and threaten a7.', ['d4c6'], 'From c6 the knight attacks a7.', 'The rook attacks d7 and the knight attacks a7.'),
  move('Kg1 kh8 Qb1 rc4 be4', 'Move the queen to d3 to threaten both pieces.', ['b1d3'], 'Attack both targets along the diagonals.', 'Qd3 attacks e4 and c4.'),
])

export const discoveredAttack = lesson('discovered-attack', [
  glossarySection('discovered-attack', 0, 'Reveal a rook attack', 'The knight blocks its rook’s attack on the enemy queen. Nd6 reveals the e-file.', 'The rook attacks the queen on e7.'),
  teach('Reveal the diagonal', 'Kh1 kh8 Bb2 Nd4 rg7', [['d4c6','Nc6 opens the b2–g7 line for the bishop.']],
    'The bishop attacks the rook from a distance. The moving knight may create an additional threat.', attack('b2g7')),
  teach('Capture and reveal', 'Kg1 kg8 Rd1 Bd4 qd7 pc5', [['d4c5','Bxc5 removes a pawn while uncovering the rook attack on d7.']],
    'The moving bishop wins a pawn and the rook attacks the queen.', attack('d1d7')),
], [
  move('Kh1 kh8 Rc1 Nc4 qc7', 'Reveal the rook’s attack on the black queen.', ['c4a3','c4a5','c4b2','c4b6','c4d2','c4d6','c4e3','c4e5'], 'Move the knight off the c-file.', 'The rook attacks c7.'),
  recognize('Kh1 kh8 Ba1 Nc3 rf6', 'Which piece will reveal the bishop attack by moving away?', ['Knight c3','King h1','Bishop a1'], 'Knight c3', 'The knight currently blocks the a1–f6 diagonal.'),
  move('Kh1 kg8 Ra1 Ba4 qa7 pb5', 'Capture the pawn and uncover the rook attack on a7.', ['a4b5'], 'The bishop can make a capture off the a-file.', 'Bxb5 uncovers the rook attack.'),
])

export const discoveredCheck = lesson('discovered-check', [
  glossarySection('discovered-check', 0, 'Rook discovered check', 'Nc5+ opens the e-file against the king and attacks the queen on b7.', 'Black must respond to the revealed rook check.'),
  teach('Capture with discovered check', 'Kh1 ke8 Re1 Be4 pd5', [['e4d5','Bxd5 captures the pawn, unveiling the rook check.']],
    'The bishop makes its capture while the rook checks. This is stronger than an ordinary discovered attack because Black must address check.', attack('e1e8')),
  teach('Black uncovers check', 'Ke1 ka8 re8 ne5 Qd2', [['e5c4','As Black, Nc4 uncovers check from the rook and attacks the queen on d2.']],
    'The principle works for either side. The discovered checking piece is the rook.', { arrows: [...attack('e8e1').arrows!, ...support('c4d2').arrows!] }, 'b'),
], [
  move('Kh1 kd8 Rd1 Nd4', 'Reveal a check against Black’s king with the knight.', ['d4b3','d4b5','d4c2','d4c6','d4e2','d4e6','d4f3','d4f5'], 'Move the knight away from the d-file.', 'The rook gives discovered check.'),
  move('Kh1 kc8 Rc1 Bc4 pb5', 'Capture the pawn while uncovering a check.', ['c4b5'], 'The bishop captures off the c-file.', 'Bxb5+ uncovers the rook check.'),
  recognize('Kg1 ke8 Re1 Nc5 qb7', 'Which piece actually checks the king?', ['Rook e1','Knight c5','Queen b7'], 'Rook e1', 'The knight moved, revealing check from the rook.', 'b'),
], ['check'])

export const doubleCheck = lesson('double-check', [
  { ...glossarySection('double-check', 0, 'Bishop and rook double check', 'Bb5+ uncovers the rook and checks along the diagonal. Two pieces check the king simultaneously.', 'Only a king move can answer both checks.'), kingSafety: 'after' },
  { ...teach('Knight and rook double check', 'Ka1 ke8 Re1 Ne6', [['e6c7','Nc7+ gives its own check and releases the rook’s check along the e-file.']],
    'There are two checking pieces; legal king escapes are shown.', attack('c7e8 e1e8')), kingSafety: 'after' },
  { ...teach('Double-check mate', 'Kf6 kh8 Rh1 Bh6 Ne7', [['h6g7','Bg7+ releases the h-file while the bishop also attacks h8. Knight e7 covers g8 and king f6 supports g7.']],
    'Checkmate: the king has no legal response to the two checks.', attack('h1h8 g7h8')), kingSafety: 'after' },
], [
  move('Ka1 kd8 Rd1 Bd2', 'Give double check with the bishop and rook.', ['d2a5','d2g5'], 'The bishop must leave the d-file while attacking d8.', 'The bishop and rook both check the king.'),
  move('Ka1 kd8 Rd1 Nd6', 'Give a double check with the knight.', ['d6b7','d6f7'], 'Find knight moves that attack d8 and uncover the rook.', 'Both pieces check the king.'),
  { ...recognize('Ke1 ka8 re8 bb4', 'What type of move can answer this check?', ['King move','Blocking one line','Moving any pawn'], 'King move', 'Only the king can escape both checking pieces.'), kingSafety: 'both' },
], ['check'])
