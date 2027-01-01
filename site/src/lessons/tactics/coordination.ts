import { lesson, teach, recognize, move, support } from './helpers'

export const battery = lesson('battery', [
  teach('Queen and bishop battery', 'Kh1 kh8 Qd1 Bf1', [['f1e2','Be2 places the bishop in front of the queen on the d1–h5 diagonal. The queen supports the bishop and can follow along the line.']],
    'The pieces form a diagonal battery.', support('d1e2')),
  teach('Queen and rook battery', 'Kh1 kg8 Qd1 Ra2', [['a2d2','Rd2 aligns the rook with the queen on the open d-file.']],
    'The queen supports penetration by the rook on the d-file.', support('d1d2')),
  teach('Rook battery', 'Kh1 kh8 Ra1 Rc2', [['c2a2','Ra2 doubles the rooks on the a-file. The rear rook guards the front one.']],
    'Doubled rooks are particularly useful on open files.', support('a1a2 a2a8')),
  teach('Obstructed battery', 'Kh1 kh8 Qd1 Be2 Pf3', [['f3f4','The queen and bishop are aligned, but the pawn on f3 blocks the bishop’s forward line. Advancing the pawn can release that diagonal.']],
    'The battery is effective only when its line is usable and the target matters.', support('d1e2 e2h5')),
], [
  move('Kh1 kh8 Qc1 Bg1', 'Establish a diagonal battery with the bishop on e3.', ['g1e3'], 'The queen on c1 supports the c1–h6 diagonal.', 'Be3 aligns bishop and queen.'),
  move('Kh1 kg8 Qb1 Rc2', 'Move the rook onto the b-file to form a battery.', ['c2b2'], 'Put the rook in front of its queen.', 'Rb2 doubles heavy pieces on the b-file.'),
  recognize('Kh1 kh8 Qb1 Bc2 Pd3', 'Why is the diagonal battery obstructed?', ['The pawn on d3 blocks the bishop','The queen is pinned','The bishop is on the wrong color'], 'The pawn on d3 blocks the bishop', 'Alignment alone is insufficient if pieces block the shared line.'),
  move('Kh1 kh8 Ra1 Rf3', 'Double the rooks on the a-file.', ['f3a3'], 'Slide the upper rook along its rank.', 'Ra3 forms a rook battery on the a-file.'),
])

export const connectedRooks = lesson('connected-rooks', [
  teach('Develop the intervening piece', 'Kg1 kg8 Ra1 Rf1 Nc1', [['c1d3','Nd3 removes the knight between the two rooks. They now defend each other along the first rank.']],
    'Development connects the rooks and improves coordination.', support('a1f1 f1a1')),
  teach('Doubled rooks', 'Kh1 kh8 Ra1 Rf2', [['f2a2','Ra2 connects the rooks along a file instead of a rank.']],
    'These are connected and doubled rooks because they occupy the same file.', support('a1a2 a2a1')),
  teach('Coordinate along an open rank', 'Kh1 kg8 Ra1 Rc2', [['c2c1','Rc1 creates connected rooks on the first rank. Either rook can transfer pressure to an open file when the position allows.']],
    'The rooks defend each other and can coordinate on separate files.', support('a1c1 c1a1')),
], [
  recognize('Kh1 kh8 Rc2 Rc5', 'What is true about these rooks?', ['Connected and doubled','Connected only','Neither connected nor doubled'], 'Connected and doubled', 'They mutually defend along the c-file.'),
  move('Kh1 kh8 Ra1 Rg2', 'Move either rook one square to connect them along a rank.', ['a1a2','g2g1'], 'Look along the first and second ranks.', 'The rooks now defend one another.'),
  move('Kg1 kg8 Ra1 Rf1 Nb1', 'Develop the knight to connect both rooks.', ['b1a3','b1c3','b1d2'], 'Clear the first rank between a1 and f1.', 'The rooks are connected. All three knight moves clear the first rank.'),
  recognize('Kh1 kg8 Ra1 Rh2 Pc2', 'Why are these rooks not connected?', ['They occupy different ranks and files','A rook can only connect on an open file','A king must stand between them'], 'They occupy different ranks and files', 'Connected rooks must share an unobstructed rank or file.'),
])

export const bishopPair = lesson('bishop-pair', [
  teach('Complementary colors', 'Kh1 kg8 Bb2 Bd3', [['b2c3','Bc3 remains on dark squares while the bishop on d3 covers light squares. Their patterns complement each other.']],
    'The two bishops can influence both colors.', support('c3f6 d3h7')),
  teach('The open position', 'Kh1 kh8 Bc4 Be3', [
    ['c4d5','The light-square bishop moves to an active central diagonal.'],
    ['h8h7','Black moves the king away from the eighth rank.'],
    ['e3f4','The dark-square bishop improves its diagonal as well.'],
  ], 'The bishops cover different colors from active squares. Open diagonals enable long-range coordination.', support('d5g8 f4c7')),
  teach('Pawn structure matters', 'Kh1 kg8 Bd3 Be3 Pc4 Pe4 Pd4 Pf4 pd5 pe5', [['c4c5','The closed pawn structure restricts the bishops. Advancing the c-pawn frees one diagonal for the light-square bishop.']],
    'The bishop pair’s value depends on mobility and structure. In cramped positions a knight may be preferable.', support('d3b5')),
], [
  recognize('Ka1 kh8 Bb3 Be3', 'What makes these bishops a pair?', ['They cover different square colors','They stand on the same color','They are connected along a file'], 'They cover different square colors', 'b3 is light and e3 is dark.'),
  move('Kh1 kf8 Bc4 Bc3', 'Move the dark-square bishop to e5 to control g7.', ['c3e5'], 'The dark-square bishop is on c3; follow the diagonal.', 'Be5 controls g7 while the light-square bishop covers complementary squares.'),
  recognize('Kh1 kg8 Bd3 Be3 Pc4 Pe4 Pd4 Pf4 pc5 pf5', 'Why might a knight be preferable here?', ['The bishops’ forward diagonals are blocked','Two bishops are always stronger','Bishops can change square color'], 'The bishops’ forward diagonals are blocked', 'Closed pawn structures limit the bishops; knights can jump over blockers.'),
  recognize('Ka1 kh8 Bc4 Bf4', 'What is the benefit of having both bishops in this open position?', ['Long-range pressure on both colors','Automatic checkmate','Both bishops attack the same squares'], 'Long-range pressure on both colors', 'Active bishops cover complementary diagonals. The advantage still depends on the position.'),
])
