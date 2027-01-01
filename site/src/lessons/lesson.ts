import { play, seek, start, type Session } from '../chess/session'
import type { InstructionalDiagram } from '../chess/diagram'
import type { NotationReferenceData } from '../components/NotationReference'
import type { Annotations } from '../components/board/InstructionalOverlay'

export type Explanation = {
  title: string
  text: string
  annotations?: Annotations
  diagram?: InstructionalDiagram
  reference?: NotationReferenceData
  comparison?: { fen: string, caption: string, annotations: Annotations }
}

export type Demonstration = {
  uci: string
  explanations: [Explanation, ...Explanation[]]
}

export type TeachingSection = {
  title: string
  startingFen: string
  steps: Demonstration[]
  conclusion: string
  conclusionAnnotations?: Annotations
  kingSafety?: 'before' | 'after'
}

export type Exercise = {
  startingFen: string
  objective: string
  acceptedMoves: string[]
  question?: { choices: string[], answer: string }
  hint: string
  annotations?: Annotations
  success: string
  kingSafety?: 'hint' | 'result' | 'both'
}

// Continuous lessons retain their existing practice line and progress.
type LineLesson = TeachingSection & {
  steps: (Demonstration & { objective: string, hint: string })[]
}

export type SectionLesson = {
  title: string
  directSections?: boolean
  glossaryId?: string
  relatedLessons?: string[]
  sections: [TeachingSection, ...TeachingSection[]]
  exercises: [Exercise, ...Exercise[]]
}

export type Lesson = LineLesson | SectionLesson

type Learn = { mode: 'learn', session: Session, section: number, explanation: number, completedSections: number[] }
type Practice = {
  mode: 'practice'
  session: Session
  exercise: number
  completedExercises: number[]
  hint: boolean
  feedback?: 'illegal' | 'unexpected' | 'correct'
}
export type LessonState = Learn | Practice

function sections(lesson: Lesson): TeachingSection[] {
  return 'sections' in lesson ? lesson.sections : [lesson]
}

export function begin(lesson: Lesson, mode: LessonState['mode']): LessonState {
  if (mode === 'learn') {
    return { mode, session: start(sections(lesson)[0].startingFen), section: 0, explanation: 0, completedSections: [] }
  }
  const fen = 'exercises' in lesson ? lesson.exercises[0].startingFen : lesson.startingFen
  return { mode, session: start(fen), exercise: 0, completedExercises: [], hint: false }
}

export function learnView(lesson: Lesson, state: Learn) {
  const { session: { moves, cursor }, explanation, section: index } = state
  const all = sections(lesson)
  const section = all[index]
  const mismatch = moves.slice(0, cursor).findIndex((move, i) => move.uci !== section.steps[i]?.uci)
  const deviation = mismatch === -1 ? undefined : mismatch
  const step = deviation === undefined ? section.steps[cursor] : undefined
  const sectionComplete = deviation === undefined && !step
  const direct = 'sections' in lesson && lesson.directSections
  const complete = sectionComplete && (direct ? state.completedSections.length === all.length : index === all.length - 1)
  const frame: Explanation | undefined = deviation !== undefined ? undefined
    : step?.explanations[explanation] ?? {
      title: complete ? 'Example complete' : 'Section complete',
      text: section.conclusion, annotations: section.conclusionAnnotations,
    }
  const multi = 'sections' in lesson
  return {
    deviation, frame, step, complete, sectionComplete,
    showKingSafety: deviation === undefined && (section.kingSafety === "before" ? !sectionComplete : section.kingSafety === "after" && sectionComplete),
    sectionTitle: multi ? section.title : undefined,
    more: !!step?.explanations[explanation + 1],
    progress: multi ? direct ? state.completedSections.length : index + Number(sectionComplete) : cursor,
    total: multi ? all.length : section.steps.length,
    label: multi ? 'Sections completed' : 'Moves completed',
    unit: multi ? 'sections' : 'moves',
    canGoBack: index > 0 || cursor > 0 || explanation > 0,
    atStart: index === 0 && cursor === 0,
  }
}

export function practiceView(lesson: Lesson, state: Practice) {
  const total = 'exercises' in lesson ? lesson.exercises.length : lesson.steps.length
  const progress = state.completedExercises.length
  if ('exercises' in lesson) {
    const exercise = lesson.exercises[state.exercise]
    const solved = exercise.question ? state.feedback === "correct" : state.session.cursor > 0
    return {
      objective: exercise.objective, hint: exercise.hint, annotations: exercise.annotations,
      kingSafety: exercise.kingSafety, question: exercise.question, acceptedMoves: exercise.acceptedMoves, success: solved ? exercise.success : undefined,
      solved, complete: solved && progress === total,
      progress, total, label: 'Exercises completed', unit: 'exercises',
    }
  }
  const step = lesson.steps[state.session.cursor]
  return {
    objective: step?.objective, hint: step?.hint, annotations: step?.explanations.at(-1)?.annotations,
    kingSafety: undefined, question: undefined, acceptedMoves: step ? [step.uci] : [], success: undefined,
    solved: false, complete: !step && progress === total,
    progress, total, label: 'Moves completed', unit: 'moves',
  }
}

function playLearnMove(lesson: Lesson, state: Learn, uci: string): Learn {
  const session = play(state.session, uci)
  if (session === state.session) return state
  const next = { ...state, session, explanation: 0 }
  if (learnView(lesson, next).sectionComplete && !state.completedSections.includes(state.section))
    next.completedSections = [...state.completedSections, state.section]
  return next
}
export function selectSection(lesson: Lesson, state: Learn, index: number): Learn {
  const section = sections(lesson)[index]
  if (!section || !Number.isInteger(index)) return state
  return { ...state, section: index, session: start(section.startingFen), explanation: 0 }
}

export function attempt(lesson: Lesson, state: LessonState, uci: string): LessonState {
  const { session } = state
  if (state.mode === 'learn') {
    return learnView(lesson, state).frame?.diagram ? state : playLearnMove(lesson, state, uci)
  }

  const view = practiceView(lesson, state)
  if (view.solved || view.complete || view.question) return state
  if (!session.position.legal.some(move => move.uci === uci)) return { ...state, feedback: 'illegal' }
  if (!view.acceptedMoves.includes(uci)) return { ...state, feedback: 'unexpected' }
  const index = 'exercises' in lesson ? state.exercise : state.session.cursor
  const completedExercises = state.completedExercises.includes(index)
    ? state.completedExercises : [...state.completedExercises, index]
  return { ...state, session: play(session, uci), completedExercises, feedback: 'correct', hint: false }
}

export function answerQuestion(lesson: Lesson, state: LessonState, answer: string): LessonState {
  if (state.mode !== 'practice') return state
  const view = practiceView(lesson, state)
  if (!view.question || view.solved || !view.question.choices.includes(answer)) return state
  if (answer !== view.question.answer) return { ...state, feedback: 'unexpected' }
  const completedExercises = state.completedExercises.includes(state.exercise)
    ? state.completedExercises : [...state.completedExercises, state.exercise]
  return { ...state, completedExercises, feedback: 'correct', hint: false }
}

export function nextExercise(lesson: Lesson, state: Practice): Practice {
  const view = practiceView(lesson, state)
  if (!('exercises' in lesson) || !view.solved || view.complete) return state
  const exercise = state.exercise + 1
  return { ...state, exercise, session: start(lesson.exercises[exercise].startingFen), hint: false, feedback: undefined }
}

export function resetBoard(lesson: Lesson, state: LessonState): LessonState {
  if (state.mode === 'learn') return begin(lesson, 'learn')
  if ('exercises' in lesson) {
    return { ...state, session: start(lesson.exercises[state.exercise].startingFen), feedback: undefined }
  }
  const index = Math.min(state.session.cursor, lesson.steps.length - 1)
  const session = lesson.steps.slice(0, index).reduce((current, step) => play(current, step.uci), start(lesson.startingFen))
  return { ...state, session, feedback: undefined }
}

export function retryExercise(lesson: Lesson, state: Practice): Practice {
  if ('exercises' in lesson) {
    return { ...state, session: start(lesson.exercises[state.exercise].startingFen), hint: false, feedback: undefined }
  }
  const index = Math.min(state.session.cursor, lesson.steps.length - 1)
  const session = lesson.steps.slice(0, index).reduce((current, step) => play(current, step.uci), start(lesson.startingFen))
  return { ...state, session, exercise: index, hint: false, feedback: undefined }
}

export function jump(state: Learn, ply: number): Learn {
  return { ...state, session: seek(state.session, ply), explanation: 0 }
}

export function previous(lesson: Lesson, state: Learn): Learn {
  if (state.explanation > 0) return { ...state, explanation: state.explanation - 1 }
  const all = sections(lesson)
  const ply = state.session.cursor - 1
  if (ply >= 0) {
    const step = all[state.section].steps[ply]
    return step ? { ...jump(state, ply), explanation: step.explanations.length - 1 } : state
  }
  if (state.section === 0) return state
  // Revisit the completed authored line, including its final move and conclusion.
  const section = state.section - 1
  const prior = all[section]
  if ('sections' in lesson && lesson.directSections && !state.completedSections.includes(section)) return selectSection(lesson, state, section)
  const session = prior.steps.reduce((current, step) => play(current, step.uci), start(prior.startingFen))
  return { ...state, section, session, explanation: 0 }
}

export function advance(lesson: Lesson, state: Learn): Learn {
  const view = learnView(lesson, state)
  if (view.more) return { ...state, explanation: state.explanation + 1 }
  if (view.step) return playLearnMove(lesson, state, view.step.uci)
  if (view.sectionComplete && !view.complete) {
    const all = sections(lesson)
    if ('sections' in lesson && lesson.directSections) {
      const following = all.findIndex((_, i) => i > state.section && !state.completedSections.includes(i))
      const section = following >= 0 ? following : all.findIndex((_, i) => !state.completedSections.includes(i))
      return selectSection(lesson, state, section)
    }
    return selectSection(lesson, state, state.section + 1)
  }
  return state
}
