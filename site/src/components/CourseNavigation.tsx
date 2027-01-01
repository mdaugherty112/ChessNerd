import { coursePosition } from '../courses'

export function CourseNavigation({ lessonId }: { lessonId: string }) {
  const { course, index } = coursePosition(lessonId)!
  const previousLesson = course.lessons[index - 1]
  const nextLesson = course.lessons[index + 1]
  return <nav className="course-navigation" aria-label={course.title + ' course navigation'}>
    <p><span>{course.title}</span><strong>{index + 1} of {course.lessons.length}</strong></p>
    <div>
      {previousLesson && <a href={'#' + previousLesson.id} className="secondary"><span>Previous Lesson</span><strong>{previousLesson.title}</strong></a>}
      {nextLesson && <a href={'#' + nextLesson.id} className="secondary"><span>Next Lesson</span><strong>{nextLesson.title}</strong></a>}
    </div>
  </nav>
}
