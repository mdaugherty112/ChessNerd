import { studyFen } from '../../chess/studyFen'
import { play, start } from '../../chess/session'
import type { Annotations } from '../../components/board/InstructionalOverlay'
import { arrows, glossaryById } from '../../glossary/data'
import { authoredMoveMarks, exercise, question } from '../examples'
import type { SectionLesson, TeachingSection, Exercise } from '../lesson'

type Step = [uci: string, text: string, annotations?: Annotations]
export function teach(title: string, placements: string, steps: Step[], conclusion: string, after?: Annotations, turn: 'w' | 'b' = 'w'): TeachingSection {
  const startingFen = studyFen(placements, turn)
  let session = start(startingFen)
  const demonstrations = steps.map(([uci, text, annotations]) => {
    const step = { uci, explanations: [{ title, text, annotations: annotations ?? authoredMoveMarks(session.position.fen, uci) }] } as TeachingSection['steps'][number]
    session = play(session, uci)
    return step
  })
  return { title, startingFen, steps: demonstrations, conclusion, conclusionAnnotations: after }
}
export function glossarySection(id: string, index: number, title: string, text: string, conclusion: string): TeachingSection {
  const example = glossaryById.get(id)!.demos[index]
  let session = start(example.fen)
  const steps = example.moves.map((uci, i) => {
    const step: TeachingSection['steps'][number] = { uci, explanations: [{ title, text: i === 0 ? text : 'Continue the illustrative line.',
      annotations: authoredMoveMarks(session.position.fen, uci) }] }
    session = play(session, uci)
    return step
  })
  return { title, startingFen: example.fen, steps, conclusion, conclusionAnnotations: example.after }
}
export function move(placements: string, objective: string, acceptedMoves: string[], hint: string, success: string, turn: 'w' | 'b' = 'w') {
  return exercise(studyFen(placements, turn), objective, acceptedMoves, hint, success)
}
export function recognize(placements: string, objective: string, choices: string[], answer: string, success: string, turn: 'w' | 'b' = 'w') {
  return question(studyFen(placements, turn), objective, choices, answer, success)
}
export function lesson(id: string, sections: [TeachingSection, ...TeachingSection[]], exercises: [Exercise, ...Exercise[]], relatedLessons?: string[]): SectionLesson {
  return { title: glossaryById.get(id)!.name, glossaryId: id, directSections: true, sections, exercises, relatedLessons }
}
export const attack = (paths: string) => arrows(paths, 'red')
export const support = (paths: string) => arrows(paths, 'blue')
