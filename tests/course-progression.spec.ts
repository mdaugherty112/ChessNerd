import { expect, test, type Page } from '@playwright/test'
import { pieceLessons } from '../site/src/lessons/fundamentals'
import { learningProgressKey } from '../site/src/learningProgress'

function square(page: Page, coordinate: string) {
  return page.locator('[data-square="' + coordinate + '"]')
}

async function playMove(page: Page, uci: string) {
  await square(page, uci.slice(0, 2)).click()
  await square(page, uci.slice(2, 4)).click()
}

async function finishLearn(page: Page, id: string) {
  const lesson = pieceLessons[id]!
  await page.goto('./#' + id)
  const guide = page.getByRole('region', { name: 'Lesson guide' })
  const sections = 'sections' in lesson ? lesson.sections : [lesson]
  for (const [index, section] of sections.entries()) {
    for (const step of section.steps) {
      for (let frame = 1; frame < step.explanations.length; frame++) {
        await guide.getByRole('button', { name: 'Next Explanation', exact: true }).click()
      }
      await guide.getByRole('button', { name: 'Next Move', exact: true }).click()
    }
    if (index < sections.length - 1) {
      await guide.getByRole('button', { name: 'Next Section', exact: true }).click()
    }
  }
  return guide
}

async function finishPractice(page: Page, id: string) {
  const lesson = pieceLessons[id]!
  const guide = page.getByRole('region', { name: 'Lesson guide' })
  await guide.getByRole('button', { name: 'Start Practice', exact: true }).click()
  if ('exercises' in lesson) {
    for (const [index, exercise] of lesson.exercises.entries()) {
      await playMove(page, exercise.acceptedMoves[0])
      if (index < lesson.exercises.length - 1) {
        await guide.getByRole('button', { name: 'Next Exercise', exact: true }).click()
      }
    }
  } else {
    for (const step of lesson.steps) await playMove(page, step.uci)
  }
  return guide
}

test('instructional knight arrows share one above-piece layer and do not block flipped board input', async ({ page }) => {
  await page.goto('./#knight')
  const guide = page.getByRole('region', { name: 'Lesson guide' })
  await guide.getByRole('button', { name: 'Next Explanation', exact: true }).click()
  await guide.getByRole('button', { name: 'Next Move', exact: true }).click()
  await guide.getByRole('button', { name: 'Next Section', exact: true }).click()
  const arrow = page.locator('.arrows [data-shape="angular"]')
  await expect(arrow).toHaveCount(1)
  await expect(arrow).toHaveAttribute('data-destinations', 'a3 c3')
  expect(await page.locator('.arrows').evaluate(node => getComputedStyle(node).zIndex)).toBe('9')
  expect(await page.locator('.arrows').evaluate(node => getComputedStyle(node).pointerEvents)).toBe('none')
  expect(await page.locator('.arrows').evaluate(node => getComputedStyle(node).opacity)).toBe('0.8')
  await expect(square(page, 'b2').locator('.playing-piece img')).toBeVisible()
  expect(await square(page, 'b2').locator('.piece-slot').evaluate(node => getComputedStyle(node).zIndex)).toBe('5')

  await page.getByRole('button', { name: 'Flip board' }).click()
  await page.setViewportSize({ width: 320, height: 780 })
  await expect(arrow).toBeVisible()
  await expect(arrow).toHaveAttribute('data-bend', '650,250')
  await square(page, 'b1').click()
  await square(page, 'c3').click()
  await expect(square(page, 'c3')).toHaveAccessibleName(/White knight/)
})

test('reset and retry preserve session progress while confirmed restart preserves earned learning records', async ({ page }, info) => {
  const guide = await finishLearn(page, 'knight')
  await guide.getByRole('button', { name: 'Start Practice', exact: true }).click()
  await guide.getByRole('button', { name: 'Show Hint', exact: true }).click()
  await page.getByRole('button', { name: 'Reset board' }).click()
  await expect(page.getByRole('progressbar', { name: 'Exercises completed' })).toHaveAttribute('value', '0')
  await expect(page.locator('.arrows')).toBeVisible()
  await playMove(page, 'e5c6')
  const progress = page.getByRole('progressbar', { name: 'Exercises completed' })
  await expect(progress).toHaveAttribute('value', '1')
  await guide.getByRole('button', { name: 'Retry Exercise', exact: true }).click()
  await expect(progress).toHaveAttribute('value', '1')
  await expect(square(page, 'e5')).toHaveAccessibleName(/White knight/)
  await expect(page.locator('.previous-square')).toHaveCount(0)
  await playMove(page, 'e5g6')
  await expect(progress).toHaveAttribute('value', '1')
  await page.getByRole('button', { name: 'Reset board' }).click()
  await expect(progress).toHaveAttribute('value', '1')
  await expect(square(page, 'e5')).toHaveAccessibleName(/White knight/)
  await playMove(page, 'e5c6')
  await expect(progress).toHaveAttribute('value', '1')
  await guide.getByRole('button', { name: 'Next Exercise', exact: true }).click()
  await expect(progress).toHaveAttribute('value', '1')

  const lesson = pieceLessons.knight!
  if (!('exercises' in lesson)) throw new Error('Expected exercise lesson')
  for (let index = 1; index < lesson.exercises.length; index++) {
    await playMove(page, lesson.exercises[index].acceptedMoves[0])
    if (index < lesson.exercises.length - 1) {
      await guide.getByRole('button', { name: 'Next Exercise', exact: true }).click()
    }
  }
  await expect(guide.getByRole('heading', { name: 'Practice complete' })).toBeVisible()
  await expect(guide.getByRole('link', { name: 'Next Lesson: Bishop' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('practice-completion.png'), fullPage: true })
  await expect(page.getByRole('img', { name: 'Learn and Practice complete' })).toBeVisible()

  page.once('dialog', dialog => dialog.dismiss())
  await guide.getByRole('button', { name: 'Restart Practice', exact: true }).click()
  await expect(progress).toHaveAttribute('value', '5')
  page.once('dialog', dialog => dialog.accept())
  await guide.getByRole('button', { name: 'Restart Practice', exact: true }).click()
  await expect(progress).toHaveAttribute('value', '0')
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), learningProgressKey)
  expect(saved.lessons['piece-movement/knight']).toMatchObject({ learnComplete: true, practiceComplete: true })
})

test('course navigation, persistence, independent mode status, and completion screens work across reloads', async ({ page }, info) => {
  const pawn = await finishLearn(page, 'pawn')
  await expect(pawn.getByRole('heading', { name: 'Lesson complete' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('learn-completion.png'), fullPage: true })
  const progress = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), learningProgressKey)
  expect(progress.lessons['piece-movement/pawn']).toMatchObject({ learnComplete: true, practiceComplete: false })
  await expect(page.getByRole('img', { name: 'Learn complete' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('img', { name: 'Learn complete' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('navigation-progress.png'), fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.screenshot({ path: info.outputPath('navigation-progress-mobile.png'), fullPage: true })
  await page.getByRole('button', { name: 'Close navigation' }).click()

  await page.getByRole('navigation', { name: 'Piece Movement course navigation' })
    .getByRole('link', { name: 'Next Lesson Knight' }).click()
  await expect(page).toHaveURL(/#knight$/)
  await expect(page.getByRole('navigation', { name: 'Piece Movement course navigation' })
    .getByRole('link', { name: 'Previous Lesson Pawn' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Piece Movement course navigation' })
    .getByRole('link', { name: 'Previous Lesson Pawn' }).click()
  await expect(page).toHaveURL(/#pawn$/)
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await expect(page.getByRole('img', { name: 'Learn complete' })).toBeVisible()
})

test('the final lesson shows course completion without an unavailable next lesson', async ({ page }, info) => {
  const guide = await finishLearn(page, 'king')
  await expect(guide.getByRole('heading', { name: 'Course complete' })).toBeVisible()
  await expect(guide.getByRole('link', { name: /Next Lesson/ })).toHaveCount(0)
  await finishPractice(page, 'king')
  await expect(guide.getByRole('heading', { name: 'Course complete' })).toBeVisible()
  await expect(guide.getByText(/final King lesson and all 5 exercises/)).toBeVisible()
  await page.screenshot({ path: info.outputPath('final-course-completion.png'), fullPage: true })
  await expect(page.getByRole('navigation', { name: 'Piece Movement course navigation' })
    .getByRole('link', { name: 'Previous Lesson Queen' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Piece Movement course navigation' }).getByRole('link', { name: /Next Lesson/ })).toHaveCount(0)
})

test('settings can reset learning progress only after confirmation', async ({ page }) => {
  await finishLearn(page, 'pawn')
  await page.getByRole('button', { name: 'Settings' }).click()
  const dialog = page.getByRole('dialog', { name: 'Settings' })
  await dialog.getByRole('tab', { name: 'Learning' }).click()
  page.once('dialog', alert => alert.dismiss())
  await dialog.getByRole('button', { name: 'Reset Learning Progress' }).click()
  await expect(page.getByRole('img', { name: 'Learn complete' })).toBeVisible()
  page.once('dialog', alert => alert.accept())
  await dialog.getByRole('button', { name: 'Reset Learning Progress' }).click()
  await expect(page.getByRole('img', { name: 'In progress' }).first()).toBeVisible()
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), learningProgressKey)
  expect(saved.lessons['piece-movement/pawn']).toMatchObject({ started: true, learnComplete: false, practiceComplete: false })
})
