import { pieces } from './library'
import { pieceLessons } from './lessons/fundamentals'

export type CourseLesson = { id: string, title: string, summary: string }
export type Course = { id: string, title: string, lessons: CourseLesson[] }

export const courses: Course[] = [{
  id: 'piece-movement',
  title: 'Piece Movement',
  lessons: pieces.filter(piece => pieceLessons[piece.id]).map(({ id, title, summary }) => ({ id, title, summary: summary! })),
}]

export function coursePosition(lessonId: string) {
  for (const course of courses) {
    const index = course.lessons.findIndex(lesson => lesson.id === lessonId)
    if (index !== -1) return { course, index, lesson: course.lessons[index] }
  }
}
