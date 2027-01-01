import { activities, memoryTopic } from './vision/activities'
import { glossaryById } from './glossary/data'

export type Topic = {
  id: string
  title: string
  children?: Topic[]
  summary?: string
}

export const pieces = [
  { id: 'pawn', title: 'Pawn', summary: 'Moves forward and captures diagonally.' },
  { id: 'knight', title: 'Knight', summary: 'Moves in an L shape and can jump over pieces.' },
  { id: 'bishop', title: 'Bishop', summary: 'Slides diagonally on one color.' },
  { id: 'rook', title: 'Rook', summary: 'Travels along ranks and files.' },
  { id: 'queen', title: 'Queen', summary: 'Combines the moves of a rook and a bishop.' },
  { id: 'king', title: 'King', summary: 'Steps one square in any direction, out of danger.' },
]

export const movement = { id: 'piece-movement', title: 'Piece Movement', children: pieces }

export const specialMoves = { id: 'special-moves', title: 'Special Moves', children: [
  { id: 'castling', title: 'Castling', summary: 'Learn both sides of castling and when it is legal.' },
  { id: 'en-passant', title: 'En Passant', summary: 'Capture a passing pawn and understand the immediate opportunity.' },
  { id: 'promotion', title: 'Promotion', summary: 'Choose a new piece when a pawn reaches the last rank.' },
] }

export const outcomes = { id: 'game-outcomes', title: 'Check and Game Outcomes', children: [
  { id: 'check', title: 'Check', summary: 'Recognize check and find a legal escape.' },
  { id: 'checkmate', title: 'Checkmate', summary: 'Recognize and deliver mate in one.' },
  { id: 'stalemate', title: 'Stalemate', summary: 'Recognize and avoid accidental stalemate.' },
  { id: 'draws', title: 'Other Draw Conditions', summary: 'Distinguish claimable and automatic draws.' },
] }

export const notation = { id: 'notation', title: 'Notation & Symbols', children: [
  { id: 'algebraic', title: 'Algebraic Notation', summary: 'Read and execute standard algebraic notation.' },
  { id: 'move-symbols', title: 'Move Evaluation Symbols', summary: 'Explore curated examples of move classifications.' },
  { id: 'position-evaluation', title: 'Position Evaluation' },
  { id: 'move-history', title: 'Reading Move History' },
  { id: 'analysis', title: 'Understanding Engine Analysis' },
] }

export const fundamentalTactics = { id: 'fundamental-tactics', title: 'Fundamental Tactics', children: [
  { id: 'fork', title: 'Fork', summary: 'Attack multiple targets with one piece.' },
  { id: 'pin', title: 'Pin', summary: 'Restrict a piece along a valuable attack line.' },
  { id: 'skewer', title: 'Skewer', summary: 'Force a front target away and expose the target behind it.' },
  { id: 'double-attack', title: 'Double Attack', summary: 'Create two simultaneous threats.' },
  { id: 'discovered-attack', title: 'Discovered Attack', summary: 'Reveal a hidden attack from a sliding piece.' },
  { id: 'discovered-check', title: 'Discovered Check', summary: 'Uncover a check and create forcing threats.' },
  { id: 'double-check', title: 'Double Check', summary: 'Check the king with two pieces at once.' },
] }
export const coordination = { id: 'piece-coordination', title: 'Piece Coordination', children: [
  { id: 'battery', title: 'Battery', summary: 'Align sliding pieces to concentrate pressure.' },
  { id: 'connected-rooks', title: 'Connected Rooks', summary: 'Connect rooks on clear ranks and files.' },
  { id: 'bishop-pair', title: 'Bishop Pair', summary: 'Use complementary bishop coverage.' },
] }
export const glossaryTopic: Topic = { id: "glossary", title: "Chess Glossary", children: [{ id: 'terminology-training', title: 'Flashcards & Quizzes' }] }

export const library: Topic[] = [
  {
    id: 'fundamentals', title: 'Chess Fundamentals',
    children: [
      { id: 'coordinates', title: 'Board & Coordinates' },
      movement,
      { id: 'captures', title: 'Capturing Pieces' },
      specialMoves,
      outcomes,
      notation,
    ],
  },
  {
    id: 'openings', title: 'Opening Academy',
    children: [
      { id: 'white', title: 'White Repertoire' },
      { id: 'black', title: 'Black Repertoire' },
      { id: 'principles', title: 'Opening Principles' },
    ],
  },
  { id: 'middlegame', title: 'Middlegame' },
  { id: 'tactics', title: 'Tactics & Patterns', children: [fundamentalTactics, coordination, { id: 'advanced-tactics', title: 'Advanced Tactics' }] },
  { id: 'endgames', title: 'Endgames' },
  { id: 'vision', title: 'Board Vision & Visualization', children: [...activities.map(({ id, title, summary }) => ({ id, title, summary })), memoryTopic] },
  glossaryTopic,
  { id: 'practice', title: 'Practice Arena' },
]

function findPath(id: string, topics: Topic[]): Topic[] | undefined {
  for (const topic of topics) {
    if (id === topic.id) return [topic]
    const path = topic.children && findPath(id, topic.children)
    if (path) return [topic, ...path]
  }
}

export function pathFor(hash: string): Topic[] {
  const term = hash.startsWith('#glossary-') && glossaryById.get(hash.slice(10))
  if (term) return [glossaryTopic, { id: 'glossary-' + term.id, title: term.name }]
  return findPath(hash.slice(1), library) ?? [library[0], movement]
}
