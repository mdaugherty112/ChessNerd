import { expect, test } from '@playwright/test'
import { lessons } from '../site/src/lessons/expansion'
import type { SectionLesson } from '../site/src/lessons/lesson'
const ids = ['fork','pin','skewer','double-attack','discovered-attack','discovered-check','double-check','battery','connected-rooks','bishop-pair']
for (const id of ids) test(id + ' lesson opens, completes Learn and accepts practice', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  const lesson = lessons[id] as SectionLesson
  await page.goto('./#' + id)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title)
  await page.getByLabel('Lesson section').selectOption(String(lesson.sections.length - 1))
  const guide = page.getByRole('region', { name: 'Lesson guide' })
  for (let i = 0; i < 60 && !(await guide.getByText(/Lesson complete|Course complete/, { exact: true }).isVisible()); i++) {
    await guide.getByRole('button', { name: /Next Move|Next Section|Next Explanation/ }).click()
  }
  await expect(guide.getByText(/Lesson complete|Course complete/, { exact: true })).toBeVisible()
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: info.outputPath(id + '-learn.png'), fullPage: true })
  await guide.getByRole('button', { name: 'Start Practice' }).click()
  for (const [index, exercise] of lesson.exercises.entries()) {
    if (exercise.question) await guide.getByRole('button', { name: exercise.question.answer, exact: true }).click()
    else {
      const uci = exercise.acceptedMoves[0]
      await page.locator('.play-area [data-square="' + uci.slice(0,2) + '"]').click()
      await page.locator('.play-area [data-square="' + uci.slice(2,4) + '"]').click()
    }
    if (index === 0) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await page.screenshot({ path: info.outputPath(id + '-practice.png'), fullPage: true })
    }
    if (index < lesson.exercises.length - 1) await guide.getByRole('button', { name: 'Next Exercise' }).click()
  }
  await expect(guide.getByText(/Practice complete|Course complete/, { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})
