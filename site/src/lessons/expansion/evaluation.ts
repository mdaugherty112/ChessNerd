import { startingPosition } from '../../chess/rules'

export type EvaluationExample = {
  title: string, fen: string, line: string[], explanation: string, consequence: string,
  alternative?: { line: string[], text: string, saferReply?: boolean }
}
export type Classification = {
  id: string, title: string, symbol: string, color: string, ink?: string, definition: string, examples: EvaluationExample[]
}
const mate = '7k/8/5KQ1/8/8/8/8/8 w - - 0 1'
const fork = '8/4P1k1/5q2/8/8/8/K7/8 w - - 0 1'
const queen = '7k/8/8/3r4/8/8/3Q4/7K w - - 0 1'
const pawn = '7k/8/3p4/4P3/8/8/8/7K w - - 0 1'
const castle = '4k3/8/8/8/8/8/8/4K2R w K - 0 1'

// These labels are editorial examples of ideas, not numerical engine grades.
export const classifications: Classification[] = [
  { id: 'brilliant', title: 'Brilliant', symbol: '!!', color: '#087c81', definition: 'An unusually imaginative move with a concrete tactical justification.', examples: [
    { title: 'Queen sacrifice for smothered mate', fen: '5r1k/6pp/4Q2N/8/8/8/8/K7 w - - 0 1', line: ['e6g8','f8g8','h6f7'], explanation: 'The queen offers itself on g8. The knight guards g8 and the king is boxed in by its own pawns.', consequence: 'After Rxg8, Nf7# finishes the forced mating pattern.' },
    { title: 'Underpromotion fork', fen: fork, line: ['e7e8n','g7h7','e8f6'], explanation: 'The knight promotion checks the king and attacks the queen. This is a creative fork rather than a routine promotion.', consequence: 'After the illustrated king move the knight captures the queen.', alternative: { line: ['e7e8q'], text: 'A queen promotion lacks the knight’s immediate fork.' } },
  ] },
  { id: 'great', title: 'Great', symbol: '!', color: '#285eac', definition: 'A particularly effective tactical or defensive idea.', examples: [
    { title: 'Win the checking rook', fen: 'k3r3/8/8/1B6/8/8/8/4K3 w - - 0 1', line: ['b5e8'], explanation: 'The bishop can capture the rook and answer check at the same time.', consequence: 'White removes the attacker and gains a rook.' },
    { title: 'Knight fork', fen: '7k/4q3/8/4N3/8/8/8/K7 w - - 0 1', line: ['e5g6','h8g8','g6e7'], explanation: 'Ng6+ forks the king on h8 and queen on e7.', consequence: 'After Kg8 the knight captures the queen.' },
  ] },
  { id: 'best', title: 'Best', symbol: 'star', color: '#235e40', definition: 'In analysis, a top-ranked move. Here we use demonstrable immediate objectives.', examples: [
    { title: 'Mate immediately', fen: mate, line: ['g6g7'], explanation: 'Checkmate wins immediately, so a mating move meets the strongest possible immediate objective.', consequence: 'Black has no legal reply. Other mating moves, if available, are equally decisive.' },
    { title: 'Take an undefended queen', fen: '7k/8/3q4/4P3/8/8/8/7K w - - 0 1', line: ['e5d6'], explanation: 'The pawn can capture an undefended queen. This is the strongest immediate material gain in this position.', consequence: 'The queen is removed. This is a material-based teaching objective.' },
  ] },
  { id: 'excellent', title: 'Excellent', symbol: 'check', color: '#237c36', definition: 'A strong, purposeful move that meets a clear strategic or tactical goal.', examples: [
    { title: 'Castle to develop the rook', fen: castle, line: ['e1g1'], explanation: 'Castling relocates the king and activates the rook in one move.', consequence: 'The rook is now on f1. King safety still depends on the position.' },
    { title: 'Block a check', fen: 'k3r3/8/8/8/8/2B5/8/4K3 w - - 0 1', line: ['c3e5'], explanation: 'The bishop interposes and keeps the king on its square.', consequence: 'The rook’s line is blocked. Other escapes may also be good.' },
  ] },
  { id: 'good', title: 'Good', symbol: '+', color: '#5b7759', definition: 'A sound move that follows a useful chess principle.', examples: [
    { title: 'Develop the knight', fen: startingPosition, line: ['g1f3','d7d5'], explanation: 'Nf3 develops a piece and contests central squares.', consequence: 'Black can also occupy the center; White can continue developing.' },
    { title: 'Develop the bishop', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', line: ['f1c4','g8f6'], explanation: 'Bc4 activates the bishop and eyes f7.', consequence: 'Black develops a knight. Both sides improve their pieces.' },
  ] },
  { id: 'book', title: 'Book', symbol: 'book', color: '#865b37', definition: 'A move established in opening theory; the examples illustrate familiar opening starts.', examples: [
    { title: 'Open game', fen: startingPosition, line: ['e2e4','e7e5','g1f3'], explanation: '1.e4 e5 2.Nf3 is a familiar opening sequence that contests the center.', consequence: 'White develops a knight and attacks e5.' },
    { title: 'Queen’s pawn opening', fen: startingPosition, line: ['d2d4','d7d5','c2c4'], explanation: 'The Queen’s Gambit begins with these familiar moves.', consequence: 'White challenges the d5 pawn with c4.' },
  ] },
  { id: 'tricky', title: 'Tricky', symbol: 'tricky', color: '#76516f', definition: 'A move that creates a deceptive threat, trap or difficult decision. It may be strong, dubious or risky; the label describes practical difficulty. The traditional !? annotation expresses an interesting-move judgment and is a separate convention.', examples: [
    {
      title: 'The poisoned pawn',
      fen: '4k3/3q4/8/8/3PN3/8/7K/8 w - - 0 1',
      line: ['d4d5', 'd7d5', 'e4f6', 'e8e7', 'f6d5'],
      explanation: 'White advances d5, apparently offering a free pawn to a much stronger piece. Check the knight on e4 before grabbing the pawn: f6 is a fork square. The offer is tricky because the capture looks attractive even though it exposes the queen to a forcing check.',
      consequence: 'After Qxd5?, Nf6+ forks the king and queen. In this reply line Black plays Ke7 and White wins the queen with Nxd5+. The trap depends on Black accepting the pawn.',
      alternative: { saferReply: true, line: ['d4d5', 'd7e7', 'e4f6', 'e7f6'],
        text: 'Black can decline the pawn with Qe7, staying away from the fork. If White tries Nf6+ anyway, Qxf6 captures the knight. The threat creates a decision for Black, but it does not force Black to lose the queen.' },
    },
    {
      title: 'The apparent queen sacrifice',
      fen: 'r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 2 5',
      line: ['f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5'],
      explanation: 'In this Legal’s Mate pattern, Nxe5 uncovers the queen on d1. Black may be tempted to win the queen, but must calculate White’s forcing checks before taking. The move sets a trap instead of guaranteeing a win.',
      consequence: 'If Black grabs the queen with Bxd1?, Bxf7+ drives the king to e7 and Nd5# ends the game. This is a conditional trap; Black has other replies to Nxe5.',
      alternative: { saferReply: true, line: ['f3e5', 'c6e5', 'd1g4', 'e5g4'],
        text: 'Black can capture the knight with Nxe5 instead of taking the queen. If White then tries Qxg4, Nxg4 wins the queen. The original mating trap is avoidable, and careless play by White can be costly.' },
    },
    {
      title: 'Divert the back-rank defender',
      fen: '1r4k1/5ppp/3N4/8/8/8/8/R6K w - - 0 1',
      line: ['d6b7', 'b8b7', 'a1a8', 'b7b8', 'a8b8'],
      explanation: 'White offers the knight on b7. The black rook is guarding the back rank, where Black’s own pawns leave the king no escape. Taking the knight would pull that defender away. The tempting offer relies on a specific oversight.',
      consequence: 'After Rxb7?, Ra8+ forces the rook back to b8. Rxb8# finishes the back-rank mate. Black had alternatives to capturing the knight.',
      alternative: { saferReply: true, line: ['d6b7', 'h7h6', 'a1a8', 'b8a8'],
        text: 'Black can decline the knight and play h6 to make an escape square while keeping the rook on the back rank. If White insists on Ra8, Rxa8 wins the rook. The deceptive move does not establish an objectively winning position.' },
    },
  ] },
  { id: 'inaccuracy', title: 'Inaccuracy', symbol: '?!', color: '#f1c44a', ink: '#28200b', definition: 'A small loss of efficiency or precision compared with a more purposeful choice.', examples: [
    { title: 'Early flank pawn move', fen: startingPosition, line: ['h2h3','e7e5'], explanation: 'h3 is playable but spends a tempo away from the center.', consequence: 'Black occupies the center while White has yet to develop.', alternative: { line: ['e2e4'], text: 'e4 immediately contests the center.' } },
    { title: 'Develop to the rim', fen: startingPosition, line: ['g1h3','d7d5'], explanation: 'Nh3 controls fewer central squares than Nf3 in this opening position.', consequence: 'Black occupies d5.', alternative: { line: ['g1f3'], text: 'Nf3 aims toward the center.' } },
  ] },
  { id: 'mistake', title: 'Mistake', symbol: '?', color: '#ac541a', definition: 'A move with a concrete adverse consequence, such as losing material or weakening the position.', examples: [
    { title: 'Leave the pawn hanging', fen: pawn, line: ['h1g1','d6e5'], explanation: 'The king move leaves Black free to capture the exposed pawn.', consequence: 'Black takes e5.', alternative: { line: ['e5d6'], text: 'White could capture the black pawn instead.' } },
    { title: 'Move into a capture', fen: '7k/8/8/3p4/8/2N5/8/7K w - - 0 1', line: ['c3e4','d5e4'], explanation: 'Ne4 lands on a square attacked by the d5 pawn.', consequence: 'Black captures the knight.', alternative: { line: ['c3d5'], text: 'The knight could capture the pawn instead.' } },
  ] },
  { id: 'blunder', title: 'Blunder', symbol: '??', color: '#b82e39', definition: 'A severe error with a readily demonstrable loss or missed win.', examples: [
    { title: 'Hang the queen', fen: queen, line: ['d2d3','d5d3'], explanation: 'Qd3 places the queen on the rook’s open file, undefended.', consequence: 'Black captures the queen.', alternative: { line: ['d2d5'], text: 'White can capture the undefended rook immediately.' } },
    { title: 'Throw away the win by stalemate', fen: '8/k1P5/2K5/8/8/8/8/8 w - - 0 1', line: ['c7c8q'], explanation: 'A queen promotion traps the black king without giving check.', consequence: 'The result is a draw by stalemate.', alternative: { line: ['c7c8r'], text: 'A rook promotion avoids immediate stalemate.' } },
  ] },
  { id: 'miss', title: 'Miss', symbol: 'cross', color: '#75489c', definition: 'An opportunity that the played move fails to exploit.', examples: [
    { title: 'Miss mate in one', fen: mate, line: ['g6g5','h8h7'], explanation: 'Qg5 misses the immediate mating opportunity on g7.', consequence: 'Black still has a legal move.', alternative: { line: ['g6g7'], text: 'Qg7# wins immediately.' } },
    { title: 'Miss a free rook', fen: queen, line: ['d2e2','d5d6'], explanation: 'The queen moves away from the undefended rook instead of taking it.', consequence: 'The rook escapes in this line.', alternative: { line: ['d2d5'], text: 'Qxd5 captures the free rook.' } },
  ] },
]
