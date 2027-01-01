import { expect, test, type Page } from '@playwright/test'
import { pieces } from '../site/src/library'
import { pieceLessons } from '../site/src/lessons/fundamentals'
import { classifications } from '../site/src/lessons/expansion/evaluation'
import { lessons } from '../site/src/lessons/expansion'
import { learningProgressKey } from '../site/src/learningProgress'

const guide = (page: Page) => page.getByRole('region', { name: 'Lesson guide' })
const action = (page: Page, name: string) => guide(page).getByRole('button', { name, exact: true })
const square = (page: Page, name: string) => page.locator('[data-square="' + name + '"]')
async function move(page: Page, uci: string) {
  await square(page, uci.slice(0, 2)).click()
  await square(page, uci.slice(2, 4)).click()
}
for (const piece of pieces) {
  test(piece.title + ' practice restart is always available, confirms, and preserves earned records', async ({ page }) => {
    await page.addInitScript(({ key, id }) => localStorage.setItem(key, JSON.stringify({
      version: 1, lessons: { ['piece-movement/' + id]: { started: true, learnComplete: true, practiceComplete: true } },
    })), { key: learningProgressKey, id: piece.id })
    await page.goto('./#' + piece.id)
    await action(page, 'Start Practice').click()
    await expect(action(page, 'Restart Practice')).toBeVisible()
    await expect(action(page, 'Retry Exercise')).toBeVisible()
    const lesson = pieceLessons[piece.id]!
    const uci = 'exercises' in lesson ? lesson.exercises[0].acceptedMoves[0] : lesson.steps[0].uci
    await move(page, uci)
    await expect(page.getByRole('progressbar')).toHaveAttribute('value', '1')
    page.once('dialog', dialog => dialog.dismiss())
    await action(page, 'Restart Practice').click()
    await expect(page.getByRole('progressbar')).toHaveAttribute('value', '1')
    page.once('dialog', dialog => dialog.accept())
    await action(page, 'Restart Practice').click()
    await expect(page.getByRole('progressbar')).toHaveAttribute('value', '0')
    const saved = await page.evaluate(({ key, id }) => JSON.parse(localStorage.getItem(key)!).lessons['piece-movement/' + id],
      { key: learningProgressKey, id: piece.id })
    expect(saved).toMatchObject({ learnComplete: true, practiceComplete: true })
  })
}
for (const id of ['castling','en-passant','promotion','check','checkmate','stalemate','draws','algebraic']) {
  test(id + ' complete Learn and Practice with legal board and question answers', async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./#' + id)
    const lesson = lessons[id]!
    if (!('sections' in lesson)) throw Error('Expected section lesson')
    for (const [index, section] of lesson.sections.entries()) {
      for (const step of section.steps) {
        for (let frame = 1; frame < step.explanations.length; frame++) await action(page, 'Next Explanation').click()
        await action(page, 'Next Move').click()
      }
      if (index < lesson.sections.length - 1) await action(page, 'Next Section').click()
    }
    await action(page, 'Start Practice').click()
    if (['castling','checkmate','algebraic','promotion'].includes(id)) {
      await page.screenshot({ path: info.outputPath(id + '-practice.png'), fullPage: true })
    }
    for (const [index, exercise] of lesson.exercises.entries()) {
      if (exercise.question) {
        await action(page, exercise.question.answer).click()
      } else {
        const uci = exercise.acceptedMoves[0]
        await move(page, uci)
        if (uci.length === 5) {
          const names: Record<string,string> = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' }
          await page.getByRole('dialog').getByRole('button', { name: new RegExp(names[uci[4]], 'i') }).click()
        }
      }
      await expect(page.getByRole('progressbar')).toHaveAttribute('value', String(index + 1))
      if (index < lesson.exercises.length - 1) await action(page, 'Next Exercise').click()
    }
    await expect(guide(page)).toContainText(/Practice complete|Course complete/)
    expect(errors).toEqual([])
  })
}

test('evaluation playback, alternative, mobile, and Learn-only completion persist', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('./#move-symbols')
  const list = page.getByLabel('Move classifications')
  await expect(list.getByRole('button')).toHaveCount(classifications.length)
  await expect(list.getByRole('button', { name: /Brilliant/ })).toBeVisible()
  await action(page, 'Play Demonstration').click()
  await expect(page.locator('.evaluation-badge svg')).toHaveAccessibleName('Brilliant')
  await expect(page.getByRole('table').getByRole('img', { name: 'Brilliant' })).toBeVisible()
  await page.screenshot({ path: info.outputPath('evaluation-desktop.png'), fullPage: true })
  await action(page, 'Show Consequence').click()
  await action(page, 'Show Consequence').click()
  await expect(guide(page)).toContainText('Checkmate')
  for (const classification of classifications) {
    await list.getByRole('button', { name: classification.title, exact: true }).click()
    for (const [index, example] of classification.examples.entries()) {
      await action(page, 'Play Demonstration').click()
      for (let i = 1; i < example.line.length; i++) await action(page, 'Show Consequence').click()
      if (example.alternative) {
        const showAlternative = example.alternative.saferReply ? 'Show Safer Reply' : 'Show Better Move'
        const playAlternative = example.alternative.saferReply ? 'Play Reply Line' : 'Play Better Move'
        await action(page, showAlternative).click()
        for (let i = 0; i < example.alternative.line.length; i++) await action(page, playAlternative).click()
      }
      if (index < classification.examples.length - 1) await action(page, 'Next Example').click()
    }
  }
  await expect(guide(page)).toContainText('Lesson complete')
  await expect(action(page, 'Start Practice')).toHaveCount(0)
  await expect(page.getByRole('img', { name: 'Practice: 0 of 1 lessons complete' })).toBeVisible()
  await expect.poll(async () => page.evaluate(key => JSON.parse(localStorage.getItem(key)!).lessons['notation/move-symbols']?.learnComplete, learningProgressKey)).toBe(true)
  await page.reload()
  await expect(page.getByRole('img', { name: 'Learn: 1 of 2 lessons complete' })).toBeVisible()
  await page.setViewportSize({ width: 390, height: 880 })
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await list.getByRole('button', { name: /Blunder/ }).click()
  await action(page, 'Play Demonstration').click()
  await page.getByRole('button', { name: 'Flip board' }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: info.outputPath('evaluation-mobile-dark.png'), fullPage: true })
  expect(errors).toEqual([])
})

test('new lesson titles, boards and controls fit a narrow dark-mode phone', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 880 })
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  for (const id of ['castling','en-passant','promotion','check','checkmate','stalemate','draws','algebraic','move-symbols']) {
    await page.goto('./#' + id)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    if (id === 'algebraic') {
      await action(page, 'Start Practice').click()
      await action(page, 'Pe4').click()
      await expect(guide(page)).toContainText('Try again')
      await action(page, 'e4').click()
      await expect(page.getByRole('progressbar')).toHaveAttribute('value', '1')
      await action(page, 'Retry Exercise').click()
      await expect(page.getByRole('progressbar')).toHaveAttribute('value', '1')
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({ path: info.outputPath('notation-mobile-dark.png'), fullPage: true })
    }
  }
})

test('Tricky displays its original icon, accessible definition, conditional line and safer reply', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.goto('./#move-symbols')
  const tricky = page.getByRole('button', { name: 'Tricky', exact: true })
  await tricky.focus()
  await expect(tricky).toHaveAttribute('title', /deceptive threat.*!\?/)
  await expect(page.locator('.evaluation-definition')).toContainText('practical difficulty')
  await tricky.click()
  await expect(tricky).toHaveAttribute('aria-pressed', 'true')
  await expect(guide(page)).toContainText('The poisoned pawn')
  await action(page, 'Play Demonstration').click()
  await expect(page.locator('.evaluation-badge svg')).toHaveAccessibleName('Tricky')
  await expect(page.getByRole('table', { name: 'Move history' }).getByRole('img', { name: 'Tricky' })).toBeVisible()
  await expect(guide(page)).toContainText('forks the king and queen')
  await expect(guide(page)).toContainText('0 / 23 examples reviewed')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: info.outputPath('tricky-desktop.png'), fullPage: true })
  await action(page, 'Show Safer Reply').click()
  await expect(guide(page)).toContainText('decline the pawn')
  for (let index = 0; index < 4; index++) await action(page, 'Play Reply Line').click()
  await expect(page.getByRole('table', { name: 'Move history' })).toContainText('Qxf6')
  await expect(guide(page)).toContainText('0 / 23 examples reviewed')
  await page.setViewportSize({ width: 390, height: 880 })
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.getByRole('button', { name: 'Flip board' }).click()
  await page.evaluate(() => window.scrollTo(0, 0))
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.screenshot({ path: info.outputPath('tricky-mobile.png'), fullPage: true })
  await action(page, 'Next Example').click()
  await expect(guide(page)).toContainText('The apparent queen sacrifice')
  await action(page, 'Next Example').click()
  await expect(guide(page)).toContainText('Divert the back-rank defender')
  await expect(action(page, 'Start Practice')).toHaveCount(0)
  expect(errors).toEqual([])
})
