import { kingSafetyAnnotations } from '../chess/kingSafety'
import { studyFen } from '../chess/studyFen'
import { positionFromFen, type Piece, type Position, type Square } from '../chess/rules'
import type { InstructionalDiagram } from '../chess/diagram'
import type { Annotations } from '../components/board/InstructionalOverlay'
import { arrows } from '../glossary/data'
import { shuffle } from '../training/questions'
import { attacksFrom, attackersOf, diagram, knightDestinations, knightDistances, sameDiagonal, sharedRankFile,
  shortestKnightRoutes, singlePiece, sliderDestinations, squareColor, squares, undefendedPieces } from './geometry'

export const activities = [
  { id: 'vision-coordinates', title: 'Board Coordinates', summary: 'Recognize files, ranks and square names from either perspective.',
    variants: ['Select coordinate','Name highlighted square'] },
  { id: 'vision-colors', title: 'Square Colors', summary: 'Recognize light and dark squares and bishop color restrictions.',
    variants: ['Name square color','Select square color','Bishop color'] },
  { id: 'vision-knight', title: 'Knight Visualization', summary: 'Learn knight patterns, reachability and minimum-move routes.',
    variants: ['All destinations','One move?','Minimum moves','Shortest route','Knight attacks'] },
  { id: 'vision-sliding', title: 'Sliding Piece Visualization', summary: 'Visualize diagonals, ranks, files and blockers.',
    variants: ['Bishop diagonal','Bishop destinations','Rook alignment','Rook destinations','Rook routing','Queen attacks','Queen destinations'] },
  { id: 'vision-attacks', title: 'Attack Recognition', summary: 'Identify threats, defenses and legal captures.',
    variants: ['Attacked squares','Attacked pieces','Defended pieces','King safety','Attacking pieces','Undefended pieces','Legal captures','Pinned piece movement','Pseudo-legal movement'] },
  { id: 'vision-mental', title: 'Mental Move Visualization', summary: 'Follow short written sequences and imagine the resulting position.',
    variants: ['Knight sequence','Bishop sequence','Rook sequence'] },
] as const
export const memoryTopic = {
  id: 'vision-memory', title: 'Position Memory & Reconstruction',
  summary: 'Memorize a position, rebuild it from memory and compare every piece.',
}
export type Activity = typeof activities[number]
type Board = Position | InstructionalDiagram
export type VisionQuestion = {
  prompt: string
  board: Board
  answers: string[]
  mode: 'choice' | 'square' | 'set' | 'any' | 'route'
  options?: string[]
  marked?: Square[]
  from?: Square
  to?: Square
  square?: Square
  hint: string
  reveal: Annotations
  explanation: string
  sequence?: Square[]
  piece?: Piece['type']
}
const one = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]
const empty = diagram()
export function relationships(from: Square, targets: Square[]): Annotations {
  return { ...arrows(targets.map(to => from + to).join(' ')), squares: Object.fromEntries(targets.map(to => [to, 'green'])) }
}
function choice(prompt: string, answer: string, options: string[], board: Board, hint: string, explanation: string): VisionQuestion {
  return { prompt, mode: 'choice', board, answers: [answer], options: shuffle([...new Set(options)]), hint, explanation, reveal: {} }
}
function selectSet(prompt: string, board: Board, from: Square, targets: Square[], hint: string, explanation: string): VisionQuestion {
  return { prompt, board, from, mode: 'set', answers: targets, hint, explanation, reveal: relationships(from, targets) }
}

export function generateQuestion(activity: Activity, variant: string): VisionQuestion {
  const from = one(squares), to = one(squares.filter(square => square !== from))
  if (activity.id === 'vision-coordinates') {
    if (variant === 'Name highlighted square') return { ...choice('Name the highlighted square.', from,
      [from, ...shuffle(squares.filter(square => square !== from)).slice(0, 3)], empty, 'Use files a–h and ranks 1–8 from the current orientation.', 'The highlighted square is ' + from + '.'), marked: [from], square: from }
    return { prompt: 'Select ' + from + '.', board: empty, answers: [from], mode: 'square', square: from, hint: 'Locate the file, then the rank.',
      reveal: { squares: { [from]: 'green' } }, explanation: 'File ' + from[0] + ', rank ' + from[1] + '.' }
  }
  if (activity.id === 'vision-colors') {
    if (variant === 'Select square color') {
      const color = one(['Light','Dark'] as const)
      return { prompt: 'Select any ' + color.toLowerCase() + ' square.', board: empty, mode: 'any',
        answers: squares.filter(square => squareColor(square) === color), hint: 'a1 is dark; each step along a file or rank alternates color.',
        reveal: {}, explanation: color + ' squares share the same row-and-column parity.' }
    }
    if (variant === 'Bishop color') return choice('Can a bishop on ' + from + ' ever reach ' + to + '?',
      squareColor(from) === squareColor(to) ? 'Yes' : 'No', ['Yes','No'], singlePiece(from, 'b'),
      'Bishops stay on one color.', from + ' is ' + squareColor(from).toLowerCase() + ' and ' + to + ' is ' + squareColor(to).toLowerCase() + '.')
    return { ...choice('What color is ' + from + '?', squareColor(from), ['Light','Dark'], empty,
      'a1 is dark; b1 is light. Count alternating colors.', from + ' is ' + squareColor(from).toLowerCase() + '.'), square: from }
  }
  if (activity.id === 'vision-knight') {
    const board = singlePiece(from, 'n'), destinations = knightDestinations(from)
    const distance = knightDistances(from).get(to)!
    if (variant === 'One move?') {
      const target = Math.random() < .5 ? one(destinations) : to
      return { ...choice('Can the knight reach ' + target + ' in one move?', destinations.includes(target) ? 'Yes' : 'No',
        ['Yes','No'], board, 'Count two squares in one direction and one perpendicular.', 'A knight has ' + destinations.length + ' destinations here.'),
        from, to: target, reveal: relationships(from, destinations) }
    }
    if (variant === 'Minimum moves') return { ...choice('Minimum knight moves from ' + from + ' to ' + to + '?', String(distance),
      ['1','2','3','4','5','6'], board, 'Knight moves alternate square color. Imagine successive layers of reachable squares.',
      shortestKnightRoutes(from, to, 1)[0].join(' → ')), from, to, reveal: relationships(from, destinations) }
    if (variant === 'Shortest route') return { prompt: 'Find a shortest knight route from ' + from + ' to ' + to + '.', board,
      mode: 'route', answers: shortestKnightRoutes(from, to, 1)[0], from, to, hint: 'The minimum is ' + distance + ' moves. Each jump must be an L.',
      explanation: 'One shortest route is ' + shortestKnightRoutes(from, to, 1)[0].join(' → ') + '.', reveal: {} }
    const attackBoard = variant === 'Knight attacks' ? diagram([[from, { color: 'w', type: 'n' }],
      [destinations[0], { color: 'b', type: 'p' }], [destinations[1], { color: 'w', type: 'p' }]]) : board
    return selectSet(variant === 'Knight attacks' ? 'Select all squares controlled by this knight, including defended friendly pieces.' : 'Select every possible one-move destination.',
      attackBoard, from, destinations, 'Imagine the four T-shaped branches; the edges remove some targets.', 'These are all ' + destinations.length + ' knight destinations.')
  }
  if (activity.id === 'vision-sliding') {
    if (variant === 'Bishop diagonal') return { ...choice('Are ' + from + ' and ' + to + ' on the same diagonal?', sameDiagonal(from, to) ? 'Yes' : 'No',
      ['Yes','No'], singlePiece(from, 'b'), 'Compare the change in file and rank.', 'A diagonal changes file and rank by equal distances.'), marked: [to] }
    if (variant === 'Rook alignment') return { ...choice('Do ' + from + ' and ' + to + ' share a rank or file?', sharedRankFile(from, to) ? 'Yes' : 'No',
      ['Yes','No'], singlePiece(from, 'r'), 'Compare the file letters and rank numbers.', 'A rook moves along a shared file or rank.'), marked: [to] }
    if (variant === 'Rook routing') return { ...choice('How many rook moves are needed from ' + from + ' to ' + to + ' on an empty board?',
      sharedRankFile(from, to) ? '1' : '2', ['1','2','3'], singlePiece(from, 'r'), 'A rank and file intersect at a square.', 'Two rook moves suffice for any empty-board destination.'), marked: [to] }
    const type = variant.startsWith('Bishop') ? 'b' : variant.startsWith('Rook') ? 'r' : 'q'
    const blocker = one(sliderDestinations(from, type))
    const board = diagram([[from, { color: 'w', type }], [blocker, { color: 'w', type: 'p' }]])
    const targets = sliderDestinations(from, type, board.pieces)
    if (variant === 'Queen attacks') return { ...choice('Does the queen control ' + to + '?', targets.includes(to) ? 'Yes' : 'No',
      ['Yes','No'], board, 'Follow horizontal, vertical and diagonal rays to the first blocker.', 'A ray stops at the first occupied square.'),
      marked: [to], reveal: relationships(from, targets) }
    return selectSet('Select all reachable empty squares. The friendly pawn blocks movement.', board, from,
      targets.filter(square => square !== blocker), 'Follow each ray until the first occupied square.', 'The friendly blocker and squares beyond it are unavailable.')
  }
  if (activity.id === 'vision-attacks') {
    const mirror = Math.random() < .5
    const square = (value: Square): Square => mirror ? ('hgfedcba'['abcdefgh'.indexOf(value[0])] + value[1]) as Square : value
    const placements = 'Ke1 Re2 Nc3 Pa2 Pd5 kg8 re8 qb5 pc6'.split(' ').map(item => item[0] + square(item.slice(1) as Square)).join(' ')
    const position = positionFromFen(studyFen(placements))
    const rook = square('e2'), knight = square('c3')
    if (variant === 'Pseudo-legal movement') {
      const targets = attacksFrom(position, rook).filter(target => position.pieces.get(target)?.color !== 'w')
      return selectSet('Select all pseudo-legal rook destinations, ignoring exposure of the king.', position, rook, targets,
        'Follow the rook’s lines, stopping at blockers. Ignore the pin for this question.', 'Pseudo-legal moves account for occupancy. The pin makes some of these moves illegal.')
    }
    if (variant === 'Pinned piece movement') {
      const geometric = attacksFrom(position, rook), legal = position.legal.filter(move => move.from === rook).map(move => move.to)
      return selectSet('Select every legal rook destination. The rook is pinned to its king.', position, rook, legal,
        'The pinning line must stay blocked or the attacker must be captured.', 'The rook controls ' + geometric.join(', ') + ' but only highlighted squares are legal.')
    }
    if (variant === 'King safety') {
      const king = square('e1'), target = square(one(['d1','d2','f1','f2'] as Square[]))
      return { ...choice('Can White’s king legally move to ' + target + '?', position.legal.some(move => move.from === king && move.to === target) ? 'Yes' : 'No',
        ['Yes','No'], position, 'Consider attacks after the king leaves its starting square.', 'Legal king moves must avoid opposing attacks.'),
        from: king, to: target, marked: [target], reveal: kingSafetyAnnotations(position) }
    }
    if (variant === 'Attacking pieces') {
      const target = square('d5')
      const attackers = attackersOf(position, target, 'w')
      return { ...selectSet('Which White pieces control ' + target + '?', position, target, attackers,
        'Look backwards along each possible attack line.', 'Selected pieces control the target.'), marked: [target], reveal: arrows(attackers.map(from => from + target).join(' ')) }
    }
    if (variant === 'Undefended pieces') return { ...selectSet('Select all undefended black pieces, excluding the king.', position, 'g8',
      undefendedPieces(position, 'b'), 'A piece is undefended when no friendly piece attacks its square.', 'These black pieces have no friendly defenders.'), reveal: {} }
    if (variant === 'Legal captures') {
      const target = square('b5')
      const capturers = [...new Set(position.legal.filter(move => move.to === target && move.capture).map(move => move.from))]
      return { ...selectSet('Which White piece can legally capture the queen on ' + target + '?', position, target,
        capturers, 'Check actual move legality, including king safety.', 'Only legal capturers are highlighted.'), marked: [target], reveal: arrows(capturers.map(from => from + target).join(' ')) }
    }
    const targets = attacksFrom(position, knight).filter(target => variant === 'Attacked pieces' ? position.pieces.get(target)?.color === 'b'
      : variant === 'Defended pieces' ? position.pieces.get(target)?.color === 'w' : true)
    return selectSet((variant === 'Attacked pieces' ? 'Select opposing pieces attacked' : variant === 'Defended pieces' ? 'Select friendly pieces defended' : 'Select all squares attacked') +
      ' by the knight on ' + knight + '.', position, knight, targets, 'The knight jumps over intervening pieces.', 'The knight controls these destinations regardless of occupancy.')
  }
  const piece = variant === 'Knight sequence' ? 'n' : variant === 'Bishop sequence' ? 'b' : 'r'
  const destinations = (square: Square) => piece === 'n' ? knightDestinations(square) : sliderDestinations(square, piece)
  const middle = one(destinations(from)), final = one(destinations(middle).filter(square => square !== from))
  const board = singlePiece(from, piece)
  if (piece === 'n') {
    const correct = one(knightDestinations(final))
    return { ...choice('A knight starts on ' + from + ', moves to ' + middle + ', then ' + final + '. Which square does it now attack?', correct,
      [correct, ...shuffle(squares.filter(square => !knightDestinations(final).includes(square))).slice(0, 3)], board,
      'Visualize the final square, then apply the L pattern.', 'From ' + final + ', the knight attacks ' + knightDestinations(final).join(', ') + '.'),
      sequence: [from,middle,final], piece, reveal: relationships(final, knightDestinations(final)) }
  }
  function describe(a: Square, b: Square) {
    const dx = b.charCodeAt(0) - a.charCodeAt(0), dy = Number(b[1]) - Number(a[1])
    return [dx ? Math.abs(dx) + ' file(s) ' + (dx > 0 ? 'toward h' : 'toward a') : '', dy ? Math.abs(dy) + ' rank(s) ' + (dy > 0 ? 'toward 8' : 'toward 1') : ''].filter(Boolean).join(' and ')
  }
  if (piece === 'b') {
    const target = one(sliderDestinations(final, 'b'))
    return { ...choice('A bishop starts on ' + from + ', then moves ' + describe(from, middle) + ', then ' + describe(middle, final) + '. Which square is on its resulting diagonal?', target,
      [target, ...shuffle(squares.filter(square => square !== final && !sameDiagonal(final, square))).slice(0, 3)], board,
      'Visualize the final square, then trace its diagonals.', 'The bishop ends on ' + final + ' and controls ' + target + '.'),
      sequence: [from,middle,final], piece, reveal: relationships(final, destinations(final)) }
  }
  return { ...choice('A rook starts on ' + from + ', moves ' + describe(from, middle) + ', then ' + describe(middle, final) + '. Where is it after the sequence?',
    final, [final, ...shuffle(squares.filter(square => square !== final)).slice(0, 3)], board,
    'Follow each move in order.', 'The final square is ' + final + '.'), sequence: [from,middle,final], piece,
    reveal: relationships(final, destinations(final)) }
}
