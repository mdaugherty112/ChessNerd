import { expect, test } from '@playwright/test'
import { shortestKnightRoutes } from '../site/src/vision/geometry'
import type { Square } from '../site/src/chess/rules'

test.describe('new learning screens on a narrow dark phone', () => {
  test.use({ viewport: { width: 390, height: 850 }, colorScheme: 'dark', hasTouch: true })
  test('all five learning areas fit the viewport and share appearance', async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    for (const id of ['glossary-fork','terminology-training','vision-knight','vision-mental','battery']) {
      await page.goto('./#' + id)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
      await page.screenshot({ path: info.outputPath(id + '-mobile-dark.png'), fullPage: true })
    }
    expect(errors).toEqual([])
  })
})
test('visual recognition conceals solution annotations and shortest route accepts an alternative', async ({ page }) => {
  await page.goto('./#terminology-training')
  await page.getByLabel('Question format').selectOption('Visual recognition')
  await page.getByRole('button', { name: 'Start session' }).click()
  await expect(page.locator('.chessboard .instructional-arrows')).toHaveCount(0)
  await page.getByRole('button', { name: 'Reveal answer' }).click()
  await expect(page.locator('.training-feedback')).toBeVisible()
  await page.goto('./#vision-knight')
  await page.getByRole('button', { name: 'Practice', exact: true }).click()
  await page.getByLabel('Exercise type').selectOption('Shortest route')
  await page.getByRole('button', { name: 'Start practice' }).click()
  const prompt = await page.locator('.training-question h2').innerText()
  const [from,to] = prompt.match(/[a-h][1-8]/g) as Square[]
  const routes = shortestKnightRoutes(from,to)
  for (const square of routes.at(-1)!.slice(1)) await page.locator('[data-square="' + square + '"]').click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.getByText('Correct!', { exact: true })).toBeVisible()
})
test('activity timers end sessions and resets affect independent keys', async ({ page }) => {
  await page.goto('./#vision-coordinates')
  await page.evaluate(() => {
    localStorage.setItem('chessnerd.terminology-progress', JSON.stringify({ version: 1, reviews: {} }))
    localStorage.setItem('chessnerd.learning-progress', JSON.stringify({ version: 1, lessons: { 'piece-movement/pawn': { started: true, learnComplete: true, practiceComplete: false } } }))
  })
  await page.clock.install()
  await page.getByRole('button', { name: 'Practice', exact: true }).click()
  await page.getByLabel('60-second session').check()
  await page.getByRole('button', { name: 'Start practice' }).click()
  await page.clock.fastForward(61000)
  await expect(page.getByRole('heading', { name: 'Session complete' })).toBeVisible()
  await page.getByRole('button', { name: 'New session' }).click()
  page.on('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Reset Board Vision progress' }).click()
  const stored = await page.evaluate(() => [
    JSON.parse(localStorage.getItem('chessnerd.terminology-progress')!),
    JSON.parse(localStorage.getItem('chessnerd.learning-progress')!),
  ])
  expect(stored[0].version).toBe(1)
  expect(stored[1].lessons['piece-movement/pawn'].learnComplete).toBe(true)
})
