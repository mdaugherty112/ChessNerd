import { pieces, specialMoves, outcomes, notation } from './library'
import { lessons } from './lessons/expansion'

export type CourseLesson = { id: string, title: string, summary: string, learnOnly?: boolean }
export type Course = { id: string, title: string, lessons: CourseLesson[] }

export const courses: Course[] = [{
  id: 'piece-movement',
  title: 'Piece Movement',
  lessons: pieces.filter(piece => lessons[piece.id]).map(({ id, title, summary }) => ({ id, title, summary: summary! })),
}, { ...specialMoves, lessons: specialMoves.children }, { ...outcomes, lessons: outcomes.children }, { id: notation.id, title: notation.title, lessons: [{ id: "algebraic", title: "Algebraic Notation", summary: "Read and execute standard algebraic notation." }, { id: "move-symbols", title: "Move Evaluation Symbols", summary: "Explore curated move evaluations.", learnOnly: true }] }]

export function coursePosition(lessonId: string) {
  for (const course of courses) {
    const index = course.lessons.findIndex(lesson => lesson.id === lessonId)
    if (index !== -1) return { course, index, lesson: course.lessons[index] }
  }
}
