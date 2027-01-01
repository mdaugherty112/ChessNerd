import type { SectionLesson, TeachingSection } from '../lesson'
import { section, exercise, question, marks, moveMarks } from '../examples'
import type { NotationReferenceData } from '../../components/NotationReference'
import { positionFromFen, startingPosition } from '../../chess/rules'

const knights = '7k/8/8/8/8/8/8/1N3N1K w - - 0 1'
const rooks = '7k/8/8/8/8/R7/8/R6K w - - 0 1'
const capture = '7k/8/3p4/4P3/8/8/8/7K w - - 0 1'
const castles = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'
const promotion = '7k/P7/8/8/8/8/8/7K w - - 0 1'
const mate = '7k/8/5KQ1/8/8/8/8/8 w - - 0 1'
const check = '7k/8/8/8/8/8/8/R6K w - - 0 1'
const capturePiece = '7k/8/8/3p4/8/8/8/3R3K w - - 0 1'

function identify(fen: string, uci: string, choices: string[]) {
  const position = positionFromFen(fen)
  const move = position.legal.find(move => move.uci === uci)!
  return { ...question(fen, 'What is the SAN for ' + move.from + ' to ' + move.to + (move.promotion ? ' promoting to ' + move.promotion.toUpperCase() : '') + '?',
    choices, move.san, 'The legal move is recorded as ' + move.san + '.'), annotations: moveMarks(position, move, move.capture ? 'red' : 'green') }
}
function reference(section: TeachingSection, data: NotationReferenceData): TeachingSection {
  const first = section.steps[0]
  return { ...section, steps: [{ ...first, explanations: [{ ...first.explanations[0], reference: data }] }] }
}

function breakdown(notation: string, ...parts: [string, string][]) {
  return { notation, parts: parts.map(([token, meaning]) => ({ token, meaning })) }
}

const file = (letter: string): [string, string] => [letter, 'Destination file']
const rank = (number: string): [string, string] => [number, 'Destination rank']
const whiteE4 = positionFromFen(startingPosition).legal.find(move => move.uci === 'e2e4')!.after

export const algebraic: SectionLesson = {
  title: 'Algebraic Notation',
  sections: [
    reference(section('Coordinates and pawn moves', startingPosition, 'e2e4', 'Files run a–h from White’s left and ranks run 1–8. A pawn move records its destination alone.', 'The move table records 1. e4.', marks('e2','e4')),
      { examples: [breakdown('e4', file('e'), rank('4'))] }),
    reference(section('Piece identifiers', startingPosition, 'g1f3', 'Read the piece letter followed by its destination. Pawns have no piece letter.', 'The move history records Nf3.', marks('g1','f3')),
      { pieces: true, examples: [breakdown('Nf3', ['N', 'Knight'], file('f'), rank('3'))] }),
    reference(section('Captures', capturePiece, 'd1d5', 'The x indicates a capture.', 'Read the SAN in move history.', marks('d1','d5','red')),
      { examples: [breakdown('Rxd5', ['R', 'Rook'], ['x', 'Capture'], file('d'), rank('5'))] }),
    reference(section('Pawn captures', capture, 'e5d6', 'For a pawn capture, add its origin file before x.', 'The pawn from the e-file captured on d6.', marks('e5','d6','red')),
      { examples: [breakdown('exd6', ['e', 'Origin file'], ['x', 'Capture'], file('d'), rank('6'))] }),
    reference(section('Check and mate', mate, 'g6g7', 'A hash (#) indicates checkmate. A plus sign (+) indicates check.', 'The suffix # signals mate.'),
      { examples: [breakdown('Qg7#', ['Q', 'Queen'], file('g'), rank('7'), ['#', 'Checkmate'])] }),
    reference(section('Check suffix', check, 'a1a8', 'Ra8+ checks along the eighth rank. The plus sign is generated from the resulting position.', 'Black must answer check.'),
      { examples: [breakdown('Ra8+', ['R', 'Rook'], file('a'), rank('8'), ['+', 'Check'])] }),
    reference(section('Castle kingside', castles, 'e1g1', 'Use the capital letter O for castling.', 'The table shows O-O.'),
      { examples: [breakdown('O-O', ['O-O', 'Kingside castling'])] }),
    reference(section('Castle queenside', castles, 'e1c1', 'Queenside castling has three capital O letters.', 'Both pieces move in one turn.'),
      { examples: [breakdown('O-O-O', ['O-O-O', 'Queenside castling'])] }),
    reference(section('Promotion', promotion, 'a7a8q', 'Use = followed by the new piece letter. The check suffix follows promotion.', 'SAN records the promotion piece and check.'),
      { examples: [breakdown('a8=Q+', file('a'), rank('8'), ['=Q', 'Promote to queen'], ['+', 'Check'])] }),
    reference(section('File disambiguation', knights, 'b1d2', 'Both knights can legally reach d2. Add the origin file to distinguish the moving knight.', 'The origin file resolves the ambiguity.'),
      { examples: [breakdown('Nbd2', ['N', 'Knight'], ['b', 'Origin file'], file('d'), rank('2'))] }),
    reference(section('Rank disambiguation', rooks, 'a1a2', 'Both rooks are on the a-file and can reach a2. Add the origin rank. Sometimes both file and rank are required.', 'The origin rank resolves the ambiguity.'),
      { examples: [breakdown('R1a2', ['R', 'Rook'], ['1', 'Origin rank'], file('a'), rank('2'))] }),
    reference(section('Move numbering', startingPosition, 'd2d4', 'A move number begins with White. Use three dots when recording a Black move without its preceding White move.', 'The move history numbers both players’ moves.'),
      { examples: [breakdown('1. d4', ['1.', 'White’s first move'], file('d'), rank('4')), breakdown('1... d5', ['1...', 'Black’s first move'], file('d'), rank('5'))] }),
  ],
  exercises: [
    identify(startingPosition, 'e2e4', ['Pe4','e4','e2-e4']),
    exercise(startingPosition, 'Play Nf3.', ['g1f3'], 'N means knight, f3 is the destination.', 'The move is Nf3.'),
    identify(capturePiece, 'd1d5', ['Rd5','Rxd5','dxd5']),
    identify(capture, 'e5d6', ['d6','exd6','Pxd6']),
    identify(check, 'a1a8', ['Ra8','Ra8+','Ra8#']),
    identify(mate, 'g6g7', ['Qg7','Qg7+','Qg7#']),
    exercise(castles, 'Play O-O.', ['e1g1'], 'Move the king to g1.', 'Kingside castling.'),
    identify(castles, 'e1c1', ['O-O','O-O-O','Kc1']),
    identify(promotion, 'a7a8q', ['a8Q','a8=Q+','Qa8']),
    identify(knights, 'b1d2', ['Nd2','Nbd2','N1d2']),
    identify(rooks, 'a1a2', ['Ra2','Raa2','R1a2']),
    { ...question(whiteE4, 'Black replies e7 to e5. How is the first Black move numbered when written separately?', ['1... e5','2. e5','1. e5'], '1... e5', 'Three dots after the number indicate Black’s move.'), annotations: marks('e7','e5') },
  ],
}
