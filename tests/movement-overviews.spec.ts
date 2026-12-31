import { expect, test, type Locator } from '@playwright/test'

const introductions = [
  { id: 'knight', origin: 'd4', arrows: 8, highlights: 8 },
  { id: 'bishop', origin: 'd4', arrows: 4, highlights: 13 },
  { id: 'rook', origin: 'd4', arrows: 4, highlights: 14 },
  { id: 'queen', origin: 'd4', arrows: 8, highlights: 27 },
  { id: 'king', origin: 'd4', arrows: 8, highlights: 8 },
  { id: 'pawn', origin: 'e2', arrows: 3, highlights: 4 },
]

async function expectSharedStem(group: Locator, destinations: string[], heads: number) {
  await expect(group.locator('path')).toHaveCount(1)
  const actual = (await group.getAttribute('data-destinations'))!.split(' ').sort()
  expect(actual).toEqual(destinations.sort())
  const path = (await group.locator('path').getAttribute('d'))!
  expect(path.match(/L200 (?:-?79|-?60)/g)).toHaveLength(heads)
  // Exactly one origin-to-branch shaft and one closed outline per group.
  expect(path.match(/M25 -7 H193/g)).toHaveLength(1)
  expect(path.match(/Z/g)).toHaveLength(1)
}

for (const { id, origin, arrows, highlights } of introductions) {
  test(id + ' geometric introduction on desktop and flipped mobile', async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 960 })
    await page.goto('./#' + id)
    const board = page.locator('.chessboard')
    const guide = page.getByRole('region', { name: 'Lesson guide' })
    const action = (name: string) => guide.getByRole('button', { name, exact: true })
    const check = async () => {
      await expect(page.getByRole('status')).toHaveText('Movement diagram')
      await expect(board.locator('.playing-piece')).toHaveCount(1)
      await expect(board.locator('[data-square="' + origin + '"]')).toHaveAccessibleName(new RegExp('White ' + id))
      await expect(board.locator('.square.movable, .destination, .previous-square')).toHaveCount(0)
      await expect(board.locator('.highlight')).toHaveCount(highlights)
      await expect(board.locator('.arrows')).toHaveAccessibleName(new RegExp('arrow from ' + origin))
      const labels = (await board.locator('.arrows').getAttribute('aria-label'))!.split(', ')
      expect(labels).toHaveLength(arrows)
      if (id === 'knight') {
        const groups = board.locator('[data-shape="angular"]')
        await expect(groups).toHaveCount(4)
        for (const group of await groups.all()) {
          const destinations = (await group.getAttribute('data-destinations'))!.split(' ')
          expect(destinations).toHaveLength(2)
          await expectSharedStem(group, destinations, 2)
          await expect(group.locator('path')).toHaveAttribute('d', /L200 -79.*L200 79/)
        }
      } else {
        await expect(board.locator('[data-shape="straight"]')).toHaveCount(arrows)
      }
      if (id === 'pawn') {
        await expect(board.locator('.highlight.green')).toHaveCount(2)
        await expect(board.locator('.highlight.red')).toHaveCount(2)
        await expect(board.locator('.arrows .red')).toHaveCount(2)
      }
    }
    await check()
    await page.locator('.lesson').screenshot({ path: info.outputPath(id + '-introduction-desktop.png') })
    await board.locator('[data-square="' + origin + '"]').click()
    await board.locator('.highlight').first().click()
    await check()
    await expect(page.getByRole('table').getByRole('button')).toHaveCount(0)
    await page.getByRole('button', { name: 'Flip board' }).click()
    await check()
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 880 })
      await check()
      await expect(board.locator('.square').first()).toHaveAttribute('data-square', 'h1')
      await page.evaluate(() => window.scrollTo(0, 0))
      const bounds = (await board.boundingBox())!
      const header = (await page.getByRole('banner').boundingBox())!
      expect(bounds.y).toBeGreaterThanOrEqual(header.height)
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(880)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.screenshot({ path: info.outputPath(id + '-introduction-flipped-' + width + '.png'), fullPage: true })
      await page.getByRole('button', { name: 'Flip board' }).click()
      await check()
      await expect(board.locator('.square').first()).toHaveAttribute('data-square', 'a8')
      await page.getByRole('button', { name: 'Flip board' }).click()
    }
    await action('Next Explanation').click()
    await expect(page.getByRole('status')).toHaveText(/to move/)
    await expect(board.locator('.square.movable').first()).toBeVisible()
    await action('Previous Step').click()
    await check()
    await action('Start Practice').click()
    await expect(page.getByRole('status')).toHaveText(/to move/)
    await expect(board.locator('.square.movable').first()).toBeVisible()
    await expect(board.locator('.arrows')).toHaveCount(0)
    await action('Back to Learn').click()
    await check()
  })
}

test('knight groups retain both branches on b1 and single branches at edges and corners', async ({ page }, info) => {
  await page.goto('./#knight')
  const guide = page.getByRole('region', { name: 'Lesson guide' })
  const action = (name: string) => guide.getByRole('button', { name, exact: true })
  const groups = page.locator('[data-shape="angular"]')
  await action('Next Explanation').click()
  await action('Next Move').click()
  await action('Next Section').click()
  await expect(groups).toHaveCount(1)
  await expect(groups).toHaveAttribute('data-bend', '150,550')
  await expectSharedStem(groups, ['a3', 'c3'], 2)
  await page.locator('.lesson').screenshot({ path: info.outputPath('knight-b1.png') })
  await page.getByRole('button', { name: 'Flip board' }).click()
  await expect(groups).toHaveAttribute('data-bend', '650,250')
  await expectSharedStem(groups, ['a3', 'c3'], 2)
  await page.locator('.lesson').screenshot({ path: info.outputPath('knight-b1-flipped.png') })
  await action('Next Move').click()
  await action('Next Section').click()
  await action('Next Move').click()
  await action('Next Section').click()
  await expect(groups).toHaveCount(3)
  for (const destination of ['b1', 'b5']) {
    await expectSharedStem(page.locator('[data-destinations="' + destination + '"]'), [destination], 1)
  }
  await expectSharedStem(groups.filter({ has: page.locator('path[d*="L200 -79"][d*="L200 79"]') }), ['c2', 'c4'], 2)
  await action('Next Move').click()
  await action('Start Practice').click()
  for (let i = 0; i < 4; i++) {
    const exercise = ['e5c6', 'g1f3', 'd5b6', 'b8a6'][i]
    await page.locator('[data-square="' + exercise.slice(0, 2) + '"]').click()
    await page.locator('[data-square="' + exercise.slice(2) + '"]').click()
    await action('Next Exercise').click()
  }
  await action('Show Hint').click()
  await expect(groups).toHaveCount(2)
  for (const destination of ['b3', 'c2']) {
    await expectSharedStem(page.locator('[data-destinations="' + destination + '"]'), [destination], 1)
  }
})
