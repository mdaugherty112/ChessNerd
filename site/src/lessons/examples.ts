import type { Exercise, TeachingSection } from './lesson'
import type { Annotations } from '../components/board/InstructionalOverlay'
import type { Square } from '../chess/rules'

// Authored UCI lines use the same validated session as existing lessons.
export function marks(from: Square, to: Square, color: 'green' | 'red' = 'green'): Annotations {
  return { squares: { [to]: color }, arrows: [{ from, to, color }] }
}

export function section(title: string, startingFen: string, uci: string, text: string, conclusion: string,
  annotations?: Annotations): TeachingSection {
  return { title, startingFen, steps: [{ uci, explanations: [{ title, text, annotations }] }], conclusion }
}

export function exercise(startingFen: string, objective: string, acceptedMoves: string[], hint: string, success: string): Exercise {
  return { startingFen, objective, acceptedMoves, hint, success }
}

export function question(startingFen: string, objective: string, choices: string[], answer: string, success: string): Exercise {
  return { startingFen, objective, acceptedMoves: [], question: { choices, answer }, hint: success, success }
}
