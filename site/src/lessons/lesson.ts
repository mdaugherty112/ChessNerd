import { play, seek, start, type Session } from '../chess/session'
import type { Annotations } from '../components/board/InstructionalOverlay'

export type Explanation = {
  title: string
  text: string
  annotations?: Annotations
}

export type Lesson = {
  title: string
  startingFen: string
  steps: {
    uci: string
    objective: string
    hint: string
    explanations: [Explanation, ...Explanation[]]
  }[]
  conclusion: string
}

type Learn = { mode: 'learn', session: Session, explanation: number }
type Practice = {
  mode: 'practice'
  session: Session
  hint: boolean
  feedback?: 'illegal' | 'unexpected' | 'correct'
}
export type LessonState = Learn | Practice

export function begin(lesson: Lesson, mode: LessonState['mode']): LessonState {
  const session = start(lesson.startingFen)
  return mode === 'learn' ? { mode, session, explanation: 0 } : { mode, session, hint: false }
}

export function learnView(lesson: Lesson, { session, explanation }: Learn) {
  const { moves, cursor } = session
  const deviation = moves.slice(0, cursor).findIndex((move, i) => move.uci !== lesson.steps[i]?.uci)
  if (deviation !== -1) return { deviation }
  const step = lesson.steps[cursor]
  return {
    frame: step?.explanations[explanation] ?? { title: 'Example complete', text: lesson.conclusion },
    more: !!step?.explanations[explanation + 1],
    step,
  }
}

function playLearnMove(state: Learn, uci: string): Learn {
  const session = play(state.session, uci)
  return session === state.session ? state : { ...state, session, explanation: 0 }
}

export function attempt(lesson: Lesson, state: LessonState, uci: string): LessonState {
  const { session } = state
  if (state.mode === 'learn') return playLearnMove(state, uci)

  const step = lesson.steps[session.cursor]
  if (!step) return state
  if (!session.position.legal.some(move => move.uci === uci)) return { ...state, feedback: 'illegal' }
  if (step.uci !== uci) return { ...state, feedback: 'unexpected' }
  return { ...state, session: play(session, uci), feedback: 'correct', hint: false }
}

export function jump(state: Learn, ply: number): Learn {
  return { ...state, session: seek(state.session, ply), explanation: 0 }
}

export function previous(lesson: Lesson, state: Learn): Learn {
  if (state.explanation > 0) return { ...state, explanation: state.explanation - 1 }
  const ply = state.session.cursor - 1
  if (ply < 0 || !lesson.steps[ply]) return state
  return { ...jump(state, ply), explanation: lesson.steps[ply].explanations.length - 1 }
}

export function advance(lesson: Lesson, state: Learn): Learn {
  const { more, step } = learnView(lesson, state)
  if (more) return { ...state, explanation: state.explanation + 1 }
  return step ? playLearnMove(state, step.uci) : state
}
