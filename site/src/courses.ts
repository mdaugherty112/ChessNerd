import { pieces, specialMoves, outcomes, notation, fundamentalTactics, coordination } from './library'
import { lessons } from './lessons/expansion'

export type CourseLesson = { id: string, title: string, summary: string, learnOnly?: boolean }
export type Course = { id: string, title: string, lessons: CourseLesson[] }

export const courses: Course[] = [{
  id: 'piece-movement',
  title: 'Piece Movement',
  lessons: pieces.filter(piece => lessons[piece.id]).map(({ id, title, summary }) => ({ id, title, summary: summary! })),
}, {
  id: specialMoves.id, title: specialMoves.title, lessons: specialMoves.children,
}, {
  id: outcomes.id, title: outcomes.title, lessons: outcomes.children,
}, {
  id: notation.id, title: notation.title,
  lessons: notation.children.filter(topic => lessons[topic.id] || topic.id === 'move-symbols')
    .map(topic => ({ id: topic.id, title: topic.title, summary: topic.summary!, learnOnly: topic.id === 'move-symbols' })),
}, {
  id: fundamentalTactics.id, title: fundamentalTactics.title, lessons: fundamentalTactics.children,
}, {
  id: coordination.id, title: coordination.title, lessons: coordination.children.filter(topic => lessons[topic.id]),
}]

export function coursePosition(lessonId: string) {
  for (const course of courses) {
    const index = course.lessons.findIndex(lesson => lesson.id === lessonId)
    if (index !== -1) return { course, index, lesson: course.lessons[index] }
  }
}
