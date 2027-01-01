import type { SectionLesson } from '../lesson'
import { section, exercise, question, marks, moveMarks } from '../examples'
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
export const algebraic: SectionLesson = {
  title: 'Algebraic Notation',
  sections: [
    section('Coordinates and pawn moves', startingPosition, 'e2e4', 'Files run a–h from White’s left, ranks 1–8 from White’s side. A square combines file and rank. A pawn move records its destination alone: e4.', 'The move table records 1. e4.', marks('e2','e4')),
    section('Piece identifiers', startingPosition, 'g1f3', 'K = king, Q = queen, R = rook, B = bishop, N = knight. A pawn has no letter. Nf3 identifies a knight arriving at f3.', 'The move history records Nf3.', marks('g1','f3')),
    section('Captures', capturePiece, 'd1d5', 'Use x for a capture. Rxd5 means a rook captures on d5.', 'Read the SAN in move history.', marks('d1','d5','red')),
    section('Pawn captures', capture, 'e5d6', 'A pawn capture begins with its origin file, then x, then the destination: exd6.', 'The pawn from the e-file captured on d6.', marks('e5','d6','red')),
    section('Check and mate', mate, 'g6g7', 'A plus sign (+) means check. A hash (#) means checkmate. Qg7# ends this game.', 'The suffix # signals mate.'),
    section('Check suffix', check, 'a1a8', 'Ra8+ checks along the eighth rank. The plus sign is generated from the resulting position.', 'Black must answer check.'),
    section('Castle kingside', castles, 'e1g1', 'Write O-O using capital letter O for kingside castling.', 'The table shows O-O.'),
    section('Castle queenside', castles, 'e1c1', 'O-O-O means queenside castling.', 'Both pieces move in one turn.'),
    section('Promotion', promotion, 'a7a8q', 'a8=Q+ means promotion to a queen with check. Use =R, =B or =N for other choices.', 'SAN records the promotion piece and check.'),
    section('File disambiguation', knights, 'b1d2', 'Both knights can reach d2. Nbd2 identifies the knight from the b-file. SAN needs disambiguation only when another legal move of that piece type reaches the same square.', 'The origin file resolves the ambiguity.'),
    section('Rank disambiguation', rooks, 'a1a2', 'Both rooks are on the a-file and can reach a2. R1a2 distinguishes the rook from rank 1. Sometimes both file and rank are required.', 'The origin rank resolves the ambiguity.'),
    section('Move numbers and annotations', startingPosition, 'd2d4', 'Move 1 begins with White; 1... denotes Black’s reply. Traditional commentary uses ! for a strong move, !! for an exceptional move, ? for a mistake, ?? for a serious mistake, !? for an interesting move and ?! for a dubious one. These judgments are separate from SAN.', 'The move history numbers both players’ moves.'),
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
    question(startingPosition, 'Which traditional symbol indicates a serious mistake?', ['!!','??','!?'], '??', 'Double question marks indicate a serious mistake.'),
  ],
}
