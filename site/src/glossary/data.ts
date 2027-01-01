import { studyFen } from '../chess/studyFen'
import type { Square } from '../chess/rules'
import type { Annotations, ArrowColor } from '../components/board/InstructionalOverlay'

export const categories = ['Fundamental Tactics', 'Advanced Tactics', 'Piece Coordination', 'Opening Concepts',
  'Pawn Structures', 'Positional Strategy', 'Endgame Concepts', 'Attacking Concepts'] as const
export type Category = typeof categories[number]
export type GlossaryDemo = {
  fen: string
  moves: string[]
  caption: string
  before?: Annotations
  after?: Annotations
}
export type GlossaryTerm = {
  id: string
  name: string
  definition: string
  explanation: string
  category: Category
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  aliases: string[]
  matters: string
  useful: string
  related: string[]
  demos: GlossaryDemo[]
  lessons: string[]
}

export function arrows(paths: string, color: ArrowColor = 'green'): Annotations {
  return { arrows: paths.split(' ').filter(Boolean).map(path => {
    const from = path.slice(0, 2) as Square, to = path.slice(2, 4) as Square
    const knight = Math.abs((from.charCodeAt(0) - to.charCodeAt(0)) * (Number(from[1]) - Number(to[1]))) === 2
    return { from, to, color, shape: knight ? 'knight' : undefined }
  }) }
}

export function demo(placements: string, caption: string, moves = '', marks = '', turn: 'w' | 'b' = 'w'): GlossaryDemo {
  return { fen: studyFen(placements, turn), caption, moves: moves.split(' ').filter(Boolean),
    ...(marks ? { [moves ? 'after' : 'before']: arrows(marks) } : {}) }
}

function term(category: number, id: string, name: string, definition: string, explanation: string,
  matters: string, useful: string, related: string[], demos: GlossaryDemo[], aliases: string[] = [],
  lessons: string[] = []): GlossaryTerm {
  return { category: categories[category], id, name, definition, explanation, matters, useful, related, demos, aliases,
    difficulty: category === 1 ? 'Advanced' : category >= 4 || category === 2 ? 'Intermediate' : 'Beginner', lessons }
}

export const glossary: GlossaryTerm[] = [
  term(0, 'fork', 'Fork', 'One piece attacks two or more targets at once.',
    'A knight, pawn, bishop, rook, queen or king can fork. The defender may save both targets with a forcing reply, so calculate before assuming a gain.',
    'A single move can create competing demands on the defender.', 'Look for loose pieces and checks that attack another target.', ['double-attack'],
    [demo('Kh1 kh8 Nd4 qc7 rf8', 'Ne6 attacks the queen on c7 and rook on f8.', 'd4e6', 'e6c7 e6f8'),
      demo('Kh1 kh8 Pe4 nd6 bf6', 'e5 attacks both the knight on d6 and bishop on f6.', 'e4e5', 'e5d6 e5f6')], [], ['fork']),
  term(0, 'pin', 'Pin', 'A sliding piece restricts a piece because moving it exposes a target behind it.',
    'A bishop, rook or queen attacks along a line. The front piece shields a king or valuable piece behind it.',
    'Pins reduce freedom and can make a defended piece vulnerable.', 'Look along files, ranks and diagonals.', ['absolute-pin','relative-pin','skewer'],
    [demo('Kh1 ke8 ne7 Re1', 'The rook pins the knight to its king along the e-file.', '', 'e1e7'),
      demo('Kh1 kh8 qf7 ne6 Bd3', 'Bc4 pins the knight to its queen. The knight can still move legally.', 'd3c4', 'c4e6')], [], ['pin']),
  term(0, 'absolute-pin', 'Absolute Pin', 'A pin against the king, making moves that expose check illegal.',
    'A pinned slider can sometimes move along the line or capture the pinning piece while keeping its king safe.',
    'Legal defenses can disappear.', 'Check king safety before relying on a pinned defender.', ['pin','relative-pin'],
    [demo('Kh1 ke8 re7 Re1', 'The black rook may move along the e-file but cannot move sideways and expose its king.', '', 'e1e7 e7e8')], [], ['pin']),
  term(0, 'relative-pin', 'Relative Pin', 'A pin against a valuable piece other than the king.',
    'The pinned piece may legally move, although the piece behind it could then be captured.',
    'The threat can restrict choices without changing move legality.', 'Calculate whether a tactical reply justifies breaking the pin.', ['pin','absolute-pin','skewer'],
    [demo('Kh1 kh8 qf7 ne6 Bc4', 'The bishop attacks the knight, which shields the queen on f7.', '', 'c4e6 e6f7')], [], ['pin']),
  term(0, 'skewer', 'Skewer', 'A line attack on a valuable front target that exposes a second target when it moves.',
    'A checking skewer forces a king response. Once the king leaves the line, the rear piece may be captured.',
    'Forcing threats can expose material behind the target.', 'Find aligned valuable pieces and check whether the front target must move.', ['pin','double-attack'],
    [demo('Kh1 ke5 re7 Ra1', 'Re1+ checks the king on e5; the rook on e7 is behind it.', 'a1e1', 'e1e5'),
      demo('Ka1 ke6 qf7 Bc6 Pc4', 'Bd5+ skewers the king and queen. After Kd6, Bxf7 wins the queen.', 'c6d5 e6d6 d5f7')], [], ['skewer']),
  term(0, 'double-attack', 'Double Attack', 'One move creates two independent threats.',
    'A fork uses one piece for both attacks. A discovered attack may instead create threats with two different pieces.',
    'The defender may have insufficient resources to meet both threats.', 'Compare forcing checks, captures and mating threats.', ['fork','discovered-attack'],
    [demo('Kh1 kh8 Nd4 qc7 rf8', 'Ne6 attacks both the queen on c7 and rook on f8.', 'd4e6', 'e6c7 e6f8')], [], ['double-attack']),
  term(0, 'discovered-attack', 'Discovered Attack', 'Moving one piece reveals an attack from another piece behind it.',
    'The moving piece may make its own threat while the uncovered slider attacks along the newly opened line.',
    'Two pieces can create simultaneous threats.', 'Look for a friendly piece blocking a rook, bishop or queen.', ['discovered-check','double-attack'],
    [demo('Kh1 kh8 Re1 Ne4 qe7', 'Nd6 uncovers the rook attack on the queen.', 'e4d6', 'e1e7')], [], ['discovered-attack']),
  term(0, 'discovered-check', 'Discovered Check', 'A move uncovers check from a different piece.',
    'Because the king must respond to check, the moving piece can sometimes attack material safely for a tempo.',
    'The revealed check limits the defender’s replies.', 'Look for blocking pieces on a line toward the enemy king.', ['discovered-attack','double-check'],
    [demo('Kg1 ke8 Re1 Ne4 qb7', 'Nc5+ reveals a rook check and the knight attacks b7.', 'e4c5', 'e1e8 c5b7')], [], ['discovered-check','check']),
  term(0, 'double-check', 'Double Check', 'Two pieces check the king simultaneously.',
    'Typically a blocking piece moves away with check of its own. Only a king move can answer both checks.',
    'Capturing or blocking only one attacker cannot resolve the position.', 'Find discovered checks where the moving piece also attacks the king.', ['discovered-check','discovered-attack'],
    [demo('Kh1 ke8 Re1 Be2', 'Bb5+ uncovers the rook check and gives a bishop check.', 'e2b5', 'e1e8 b5e8')], [], ['double-check','check']),
  term(1, 'deflection', 'Deflection', 'Forcing a defender away from an important duty.',
    'An exchange or threat can make a piece abandon the square or line it guards.',
    'A previously protected target can become vulnerable.', 'Identify a defender with a vital job.', ['decoy','overloading','removal-of-the-defender'],
    [demo('Kh1 kg8 rb8 pf7 pg7 ph7 Nd6 Ra1', 'If Black accepts Nb7 with Rxb7, its rook is deflected from the back rank. Ra8+ forces the rook back and Rxb8# wins.', 'd6b7 b8b7 a1a8 b7b8 a8b8')]),
  term(1, 'decoy', 'Decoy', 'Luring a piece onto a particular unfavorable square.',
    'A sacrifice or forcing offer attracts the target to a square where another tactic works.',
    'The destination can make a fork, pin or mate possible.', 'Look for forcing captures that change the target geometry.', ['deflection','sacrifice'],
    [demo('Ka1 kh8 rf8 pg7 ph7 Qe6 Nh6', 'Qg8+ lures the black rook onto g8; Nf7# follows.', 'e6g8 f8g8 h6f7')]),
  term(1, 'overloading', 'Overloading', 'Giving a defending piece more duties than it can reliably perform.',
    'A defender may guard several pieces or a mating square; forcing it to perform one task can abandon another.',
    'A seemingly well defended position can contain tactical weaknesses.', 'Identify pieces with multiple essential responsibilities.', ['deflection','removal-of-the-defender'],
    [demo('Kh1 kh8 qd7 rc7 pe6 Rc1 Re1', 'The queen guards both c7 and e6. After Rxc7 Qxc7, White can capture the undefended pawn on e6.', 'c1c7 d7c7 e1e6')]),
  term(1, 'zwischenzug', 'Zwischenzug', 'An unexpected intermediate move before an anticipated reply.',
    'Instead of immediately recapturing, play a forcing threat first if the calculation justifies it.',
    'An extra tempo may improve the exchange.', 'Whenever a recapture seems automatic, look for a stronger forcing move.', ['tempo','double-attack'],
    [demo('Kh1 kh8 Rc1 qc6 Qf5 Pg2 Bd6', 'Qf8+ is an intermediate check before Rxc6. The bishop supports f8.', 'f5f8 h8h7 c1c6')], ['in-between move','intermediate move']),
  term(1, 'interference', 'Interference', 'Blocking communication between opposing pieces.',
    'A piece placed on a defensive line can interrupt the protection of a target.',
    'A defender may lose access to the square it guards.', 'Look for critical empty squares between a defender and its target.', ['clearance','deflection'],
    [demo('Kh1 kh8 ra8 ra2 Bb3', 'The black rooks communicate up the a-file. Ba4 would interrupt their line.', 'b3a4', 'a8a4')]),
  term(1, 'clearance', 'Clearance', 'Vacating a square or line to make it available to another piece.',
    'Moving the obstructing piece can open a route for an attacking or developing piece.',
    'A coordinated attack can gain access to a key square.', 'Find pieces occupying useful paths or destinations.', ['discovered-attack','interference'],
    [demo('Kh1 kh8 Re1 Be3', 'Bd4 clears the open e-file for the rook.', 'e3d4', 'e1e8')]),
  term(1, 'removal-of-the-defender', 'Removal of the Defender', 'Eliminating a piece that guards a target.',
    'Capture or exchange the defender so a subsequent capture or threat becomes possible.',
    'A defended target may become loose.', 'Identify the specific piece preventing a tactic.', ['deflection','overloading'],
    [demo('Kh1 kh8 Qb3 Re1 nd5 pe7', 'The knight on d5 defends e7. Qxd5 removes that defender; the rook targets e7.', 'b3d5', 'e1e7')], ['eliminating the defender']),
  term(1, 'sacrifice', 'Sacrifice', 'Intentionally offering material for compensation.',
    'A sacrifice can gain time, attacking chances, positional benefits or a forced tactical result. Compensation must justify the cost.',
    'Material count alone does not measure every advantage.', 'Calculate forcing replies and evaluate the resulting position.', ['gambit','decoy'],
    [demo('Ka1 kh8 rf8 pg7 ph7 Qe6 Nh6', 'Qg8+ sacrifices the queen to force Rxg8, allowing Nf7#.', 'e6g8 f8g8 h6f7')]),
  term(2, 'battery', 'Battery', 'Two or more sliding pieces aligned on a shared attack line.',
    'A rear rook, bishop or queen supports the front piece and can reinforce pressure as the line opens.',
    'Coordinated heavy pieces can concentrate force.', 'Arrange compatible pieces along files, ranks or diagonals.', ['connected-rooks','open-file'],
    [demo('Kh1 kh8 Qd1 Be2', 'The queen and bishop form a battery along d1–h5.', '', 'd1e2 e2h5'),
      demo('Kh1 kg8 Qd1 Ra2', 'Rd2 forms a heavy-piece battery on the d-file.', 'a2d2', 'd1d2')], [], ['battery']),
  term(2, 'connected-rooks', 'Connected Rooks', 'Rooks that defend one another along an unobstructed rank or file.',
    'Connected rooks can transfer pressure while supporting each other. Doubled rooks are specifically on the same file.',
    'Mutual protection improves coordination.', 'Develop intervening pieces to open a shared line.', ['battery','open-file'],
    [demo('Kg1 kg8 Ra1 Rf1', 'Both white rooks guard each other along the first rank.', '', 'a1f1 f1a1')], [], ['connected-rooks']),
  term(2, 'bishop-pair', 'Bishop Pair', 'Having both a light-square bishop and a dark-square bishop.',
    'The two bishops complement each other by controlling both colors. Open diagonals help them, while closed structures can favor knights.',
    'They can exert pressure over wide areas.', 'Consider keeping both bishops when the position is likely to open.', ['open-file','pawn-break'],
    [demo('Kh1 kh8 Bc4 Be3', 'The two bishops cover complementary colors.', '', 'c4f7 e3h6')], [], ['bishop-pair']),
  term(2, 'outpost', 'Outpost', 'A secure advanced square that an opposing pawn cannot easily challenge.',
    'An outpost is especially valuable for a knight when supported by a friendly pawn.',
    'A stable piece can exert lasting pressure.', 'Inspect holes in enemy pawn structures.', ['weak-square','backward-pawn'],
    [demo('Kh1 kh8 Nd5 Pc4 Pe4 pa7 ph7', 'The knight on d5 is supported by two pawns and the enemy has no c- or e-pawn to challenge it.', '', 'c4d5 e4d5')]),
  term(3, 'fianchetto', 'Fianchetto', 'Developing a bishop to b2, g2, b7 or g7 after moving the adjacent knight pawn.',
    'The bishop influences the long diagonal, which can support central control and king defense.',
    'Long-range pressure can persist as the center opens.', 'Use when the pawn structure and development plan support the diagonal.',
    ['development','center-control'], [
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', moves: ['g2g3','d7d5','f1g2'], caption: 'White moves the g-pawn and develops Bg2, looking along the long diagonal toward Black’s central pawn.', after: arrows('g2d5') },
      { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', moves: ['b2b3','e7e5','c1b2'], caption: 'On the queenside, b3 prepares Bb2 and the opposite long diagonal toward Black’s central pawn.', after: arrows('b2e5') }]),
  term(3, 'gambit', 'Gambit', 'An opening offer of material in exchange for compensation.',
    'The offered pawn or piece can accelerate development or central activity; acceptance is optional.',
    'A time or space advantage may outweigh the material.', 'Evaluate development and the opponent’s possible replies.', ['sacrifice','tempo','development'],
    [{ fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', moves: ['d2d4','d7d5','c2c4'], caption: 'The Queen’s Gambit offers the c-pawn to challenge Black’s center.', after: arrows('c4d5') }]),
  term(3, 'tempo', 'Tempo', 'A unit of chess time, normally one move.',
    'Developing with an attack can gain a tempo because the opponent must respond while the developing piece improves.',
    'Efficient development uses fewer moves.', 'Seek useful moves that create threats.', ['development','initiative','zwischenzug'],
    [demo('Kg1 kh8 Nb1 qd5', 'Nc3 develops the knight while attacking the queen on d5.', 'b1c3', 'c3d5')]),
  term(3, 'development', 'Development', 'Bringing pieces from their initial squares into useful activity.',
    'Early knight and bishop moves open lines, increase central influence and help prepare king safety.',
    'Active pieces create options.', 'Prioritize useful piece placement in early play.', ['tempo','fianchetto','center-control'],
    [{ fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', moves: ['g1f3','d7d5','b1c3'], caption: 'Both white knights develop toward the center.', after: arrows('f3e5 c3d5') }]),
  term(3, 'center-control', 'Center Control', 'Influencing the central squares d4, e4, d5 and e5.',
    'Pawns and pieces may occupy or attack central squares. Central influence often improves mobility.',
    'Central pieces reach more of the board.', 'Develop with central influence while maintaining king safety.', ['development','space-advantage'],
    [demo('Kh1 kh8 Pd4 Pe4 Nf3', 'The central pawns occupy d4 and e4 and attack c5, d5, e5 and f5.', '', 'd4e5 e4d5 f3e5')], ['centre control']),
  term(3, 'opening-theory', 'Opening Theory', 'Established knowledge about opening move orders, plans and typical positions.',
    'Theory combines analyzed lines and explanations of why certain setups work. Understanding the plan helps when a move order changes.',
    'It helps players reach playable positions with purpose.', 'Study typical structures and replies in familiar openings.', ['development','center-control'],
    [{ fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', moves: ['e2e4','e7e5','g1f3','b8c6'], caption: 'An open-game starting sequence illustrates central control and development.' }]),
  term(4, 'passed-pawn', 'Passed Pawn', 'A pawn with no opposing pawn ahead of it on its file or either adjacent file.',
    'Enemy pieces can still stop it, but no enemy pawn can stop it directly by advancing or capturing from an adjacent file.',
    'Promotion threats can tie down opposing pieces.', 'Look for chances to advance with support.', ['protected-passed-pawn','pawn-majority'],
    [demo('Kh1 kh8 Pd5 pa7 ph7', 'The d5-pawn has no enemy pawn on the c-, d- or e-files ahead of it.', '', 'd5d8')]),
  term(4, 'protected-passed-pawn', 'Protected Passed Pawn', 'A passed pawn defended by a friendly pawn.',
    'Its pawn support can make it difficult to capture and give the king freedom elsewhere.',
    'It creates a durable promotion threat.', 'Advance carefully while maintaining protection.', ['passed-pawn','pawn-chain'],
    [demo('Kh1 kh8 Pd5 Pc4 ph7', 'c4 supports the passed pawn on d5.', '', 'c4d5 d5d8')]),
  term(4, 'isolated-pawn', 'Isolated Pawn', 'A pawn with no friendly pawns on either neighboring file.',
    'It cannot receive pawn support from either side. It may also provide open lines and useful attacking squares.',
    'Its defense may require pieces.', 'Evaluate both activity and long-term pressure.', ['backward-pawn','open-file'],
    [demo('Kh1 kh8 Pd4 Pa2 Ph2 pd5', 'The white d4-pawn has no friendly pawn on c- or e-file.', '', 'd4c5 d4e5')]),
  term(4, 'doubled-pawns', 'Doubled Pawns', 'Two friendly pawns on the same file.',
    'They often arise after captures and cannot defend each other directly. They can offer useful control and open neighboring files.',
    'The front pawn can restrict the rear pawn’s mobility.', 'Consider targets and compensating activity after exchanges.', ['isolated-pawn','semi-open-file'],
    [demo('Kh1 kh8 Pc3 Pc4 Pd4', 'The two c-pawns are doubled.', '', 'c3b4 c4b5')]),
  term(4, 'backward-pawn', 'Backward Pawn', 'A pawn behind its adjacent friendly pawns that cannot advance safely.',
    'Without adjacent pawn support it may become vulnerable on a semi-open file.',
    'It can become a fixed target.', 'Identify whether the advancing square is controlled by opposing pawns.', ['weak-square','isolated-pawn','semi-open-file'],
    [demo('Kh1 kh8 Pc4 Pd3 Pe4 pc5 pe5 rd8', 'd3 cannot advance safely into d4, controlled by both black pawns.', '', 'c5d4 e5d4 d8d3')]),
  term(4, 'pawn-chain', 'Pawn Chain', 'Pawns linked diagonally by forward protection.',
    'Each pawn except the base is supported by the previous pawn. The base often requires piece defense.',
    'Chains control space and define pawn breaks.', 'Attack the base or undermine the chain with a break.', ['pawn-break','protected-passed-pawn'],
    [demo('Kh1 kh8 Pc3 Pd4 Pe5', 'The chain runs c3–d4–e5, supported from the base.', '', 'c3d4 d4e5')]),
  term(4, 'pawn-break', 'Pawn Break', 'A pawn advance or exchange that challenges a pawn structure.',
    'A break can release cramped pieces, open files or undermine an enemy pawn chain.',
    'It changes the strategic landscape.', 'Prepare breaks with piece coordination and king safety.', ['pawn-chain','space-advantage'],
    [demo('Kh1 kh8 Pd4 Pc3 pd5 pe6', 'c4 challenges the opposing d5-pawn.', 'c3c4', 'c4d5')]),
  term(4, 'pawn-majority', 'Pawn Majority', 'More pawns than the opponent on a region of the board.',
    'A majority may create a passed pawn after favorable advances and exchanges.',
    'It can create distant promotion threats.', 'Compare pawn numbers and structure on each wing.', ['passed-pawn','pawn-break'],
    [demo('Kh1 kh8 Pa2 Pb2 Pc2 pa7 pb7', 'White has a three-to-two queenside majority.', '', 'c2c4')]),
  term(5, 'prophylaxis', 'Prophylaxis', 'Anticipating and preventing an opponent’s intended plan.',
    'A quiet move may improve a position by denying an important square or tactical resource.',
    'Preventing a threat can save time later.', 'Ask what the opponent wants to play next.', ['weak-square','king-safety'],
    [demo('Kh1 kh8 Pg2 nf6', 'g3 controls f4 and h4 in advance, making those future entry squares less accessible.', 'g2g3', 'g3f4')], ['preventive play']),
  term(5, 'open-file', 'Open File', 'A file containing no pawns of either color.',
    'Rooks and queens can use open files to penetrate, attack or support other pieces.',
    'Long-range pieces gain access to distant squares.', 'Contest open files and entry squares.', ['semi-open-file','battery'],
    [demo('Kh1 kh8 Rd1 Pc2 Pe2 pc7 pe7', 'The d-file contains no pawns.', '', 'd1d8')]),
  term(5, 'semi-open-file', 'Semi-open File', 'A file without a friendly pawn but containing an opposing pawn.',
    'The friendly rook can pressure the enemy pawn directly along the file.',
    'It gives heavy pieces a natural target.', 'Place a rook behind pressure against an opposing pawn.', ['open-file','backward-pawn'],
    [demo('Kh1 kh8 Rd1 pd6 Pc2 Pe2', 'The d-file is semi-open for White, with an enemy pawn on d6.', '', 'd1d6')], ['half-open file','half open file']),
  term(5, 'weak-square', 'Weak Square', 'A square difficult to protect, especially with friendly pawns.',
    'An undefended square in the pawn structure can become a stable entry point for the opponent.',
    'It offers a target for long-term piece placement.', 'Inspect gaps created by pawn moves or exchanges.', ['outpost','prophylaxis'],
    [demo('Kh1 kh8 Nd5 pa7 ph7', 'Black has no nearby pawn to challenge d5; the knight exploits the hole.', '', 'd5f6')]),
  term(5, 'space-advantage', 'Space Advantage', 'Control of more usable territory than the opponent.',
    'Advanced pawns and active pieces can restrict enemy maneuvering. Overextended pawns may become targets.',
    'Greater room can improve piece coordination.', 'Maintain support and prepare timely breaks.', ['center-control','pawn-break'],
    [demo('Kh1 kh8 Pd5 Pe5 pc7 pd7 pe7', 'White’s advanced pawns restrict Black’s access to the center.', '', 'd5c6 e5f6')]),
  term(5, 'initiative', 'Initiative', 'The ability to create threats that compel the opponent to respond.',
    'A sequence of forcing moves may keep the opponent occupied, but the initiative can fade if threats run out.',
    'It gives one player influence over the pace of play.', 'Use active pieces and calculate successive threats.', ['tempo','double-attack'],
    [demo('Kh1 kg8 Qd3 Rd1', 'Qd8+ forces a king response while the rook supports the queen.', 'd3d8', 'd1d8 d8g8')]),
  term(6, 'opposition', 'Opposition', 'Kings facing along a rank or file with one square between them.',
    'With only king moves available, the side to move must give ground. Other pieces and pawn moves can change the result.',
    'Opposition helps determine access to key squares in pawn endings.', 'Use it to challenge or defend a king’s entry.', ['zugzwang','triangulation'],
    [demo('Ke4 ke6 Pd3', 'The kings face each other with e5 between them.', '', 'e4e5 e6e5')]),
  term(6, 'zugzwang', 'Zugzwang', 'A position where the obligation to move worsens the player’s situation.',
    'If passing were allowed the player could hold the position, but every legal move concedes something.',
    'It is central to many endgame wins.', 'Look for positions in which the opponent has run out of useful moves.', ['opposition','triangulation'],
    [demo('Ke5 ke7 Pe4', 'Black to move must yield opposition by stepping aside; the white king can advance.', '', 'e7d7 e7f7', 'b')]),
  term(6, 'triangulation', 'Triangulation', 'Using a three-move king maneuver to lose a tempo.',
    'Returning to the same square with the opponent to move can create zugzwang when the opposing king lacks equivalent moves.',
    'Changing the move order can win access to key squares.', 'Compare spare king moves in pawn endings.', ['zugzwang','opposition'],
    [demo('Kd4 kd7 Pc5', 'The triangle d4–e4–e3–d4 illustrates a king maneuver; calculate the opponent’s replies.', '', 'd4e4 e4e3 e3d4')]),
  term(6, 'square-rule', 'Square Rule', 'A geometric method for judging whether a king can catch a passed pawn.',
    'Draw a square from the pawn to its promotion rank. A king that can enter the square in time can normally catch an unsupported pawn.',
    'It simplifies racing calculations.', 'Account for move order, pawn double steps and blockers.', ['passed-pawn'],
    [demo('Kh1 kd5 Pa4', 'The pawn’s square extends from a4 to e8. Black’s king is inside it and can chase.', '', 'a4a8 a8e8 e8e4 e4a4')], ['rule of the square']),
  term(6, 'underpromotion', 'Underpromotion', 'Promoting a pawn to a rook, bishop or knight instead of a queen.',
    'A knight may give a unique check; a rook or bishop may avoid stalemate.',
    'The largest material gain is sometimes less useful than a specific piece.', 'Compare all four promotions in tactical endings.', ['zugzwang'],
    [demo('Kh1 kh8 Pa7', 'The pawn promotes to a knight on a8.', 'a7a8n')], [], ['promotion']),
  term(7, 'mating-net', 'Mating Net', 'A coordinated attack that restricts a king’s escape squares.',
    'Pieces work together to attack the king or control the exits, often leading to a forced mate.',
    'Escape control makes checking moves powerful.', 'Identify king exits and how several pieces can cover them.', ['king-safety','back-rank-weakness'],
    [demo('Kf6 kh8 Qg6', 'Qg7# completes the mating net; king f6 supports the queen.', 'g6g7', 'f6g7 g7h8')], [], ['checkmate']),
  term(7, 'king-safety', 'King Safety', 'How securely a king is protected from checks and mating threats.',
    'Pawn cover, available escape squares, friendly defenders and enemy attacking lines all matter.',
    'A vulnerable king can outweigh material advantages.', 'Evaluate threats before opening lines near your king.', ['mating-net','prophylaxis'],
    [demo('Kg1 kg8 Pf2 Pg2 Ph2 Ra1', 'The three pawns shield White’s king, but escape squares can become limited.', '', 'f2g3 h2g3')], [], ['check']),
  term(7, 'back-rank-weakness', 'Back-rank Weakness', 'A king vulnerable to a rook or queen check on its home rank.',
    'Friendly pawns can prevent the king from escaping and leave the back rank exposed.',
    'A single heavy-piece move can force mate.', 'Create an escape square or guard the entry file when necessary.', ['mating-net','king-safety'],
    [demo('Kh1 kg8 pf7 pg7 ph7 Re1', 'Re8# exploits the king trapped by its own pawns.', 'e1e8', 'e8g8')], ['back rank weakness'], ['checkmate']),
  term(7, 'perpetual-check', 'Perpetual Check', 'Repeated checks that the defender cannot escape without conceding something decisive.',
    'A perpetual checking sequence often leads to a draw by repetition. Repeating checks alone is not a distinct automatic draw rule.',
    'It can save a worse position.', 'Find repeatable safe checks against an exposed king.', ['king-safety','initiative'],
    [demo('Kh1 kh8 Qf7', 'Qh5+ Kg8 Qg5+ Kh8 Qh5+ illustrates recurring checks; a full evaluation depends on available replies.', 'f7h5 h8g8 h5g5 g8h8 g5h5')], [], ['draws']),
]

export const glossaryById = new Map(glossary.map(entry => [entry.id, entry]))
export function findTerms(query: string, category = '') {
  const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
  const words = normalize(query).split(' ').filter(Boolean)
  return glossary.filter(entry => (!category || entry.category === category) && words.every(word =>
    normalize([entry.name, entry.definition, entry.explanation, ...entry.aliases].join(' ')).includes(word)))
    .sort((a, b) => a.name.localeCompare(b.name))
}
