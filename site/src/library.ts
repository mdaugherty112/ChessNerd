import { activities } from './vision/activities'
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
  { id: 'tactics', title: 'Tactics & Patterns' },
  { id: 'endgames', title: 'Endgames' },
  { id: 'vision', title: 'Board Vision & Visualization', children: activities.map(({ id, title, summary }) => ({ id, title, summary })) },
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
