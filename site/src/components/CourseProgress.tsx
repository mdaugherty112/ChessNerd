import type { Course } from '../courses'
import { lessonRecord, type LearningProgress } from '../learningProgress'

export function CourseProgress({ course, progress }: { course: Course, progress: LearningProgress }) {
  const totals = {
    learn: course.lessons.filter(lesson => lessonRecord(progress, course.id, lesson.id).learnComplete).length,
    practice: course.lessons.filter(lesson => !lesson.learnOnly && lessonRecord(progress, course.id, lesson.id).practiceComplete).length,
  }
  return <section className="course-progress" aria-label={course.title + ' completion progress'}>
    <h2>{course.title} progress</h2>
    {(['learn', 'practice'] as const).map(mode => {
      const count = totals[mode]
      const eligible = course.lessons.filter(lesson => mode === "learn" || !lesson.learnOnly)
      const label = mode === 'learn' ? 'Learn' : 'Practice'
      return <div className="course-progress-row" key={mode} role="img"
        aria-label={`${label}: ${count} of ${eligible.length} lessons complete`}>
        <span aria-hidden="true">{label}</span>
        <div aria-hidden="true" style={{ gridTemplateColumns: `repeat(${eligible.length}, minmax(0, 1fr))` }}>{eligible.map(lesson => {
          const done = lessonRecord(progress, course.id, lesson.id)[mode + 'Complete' as 'learnComplete' | 'practiceComplete']
          return <i key={lesson.id} className={done ? 'complete' : ''} title={lesson.title} />
        })}</div>
        <strong aria-hidden="true">{count}/{eligible.length}</strong>
      </div>
    })}
  </section>
}
