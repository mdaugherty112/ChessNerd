import { expect, test, type Page, type Locator } from '@playwright/test'
import { defaults, preferenceKey, type AnimationAppearance } from '../site/src/appearance'

function board(page: Page) { return page.locator('main .chessboard') }
function square(page: Page, name: string) { return board(page).locator('[data-square="' + name + '"]') }
function guide(page: Page, name: string) {
  return page.getByRole('region', { name: 'Lesson guide' }).getByRole('button', { name, exact: true })
}

async function configure(page: Page, speed: AnimationAppearance['speed'] = 'slow', enabled = true) {
  const settings = defaults()
  settings.appearance.animation = { enabled, speed }
  settings.appearance.labels = true
  await page.addInitScript(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)),
    { key: preferenceKey, value: settings })
}

async function openPawn(page: Page) {
  await page.goto('./#pawn')
  await guide(page, 'Next Explanation').click()
}

async function move(page: Page, uci: string) {
  await square(page, uci.slice(0, 2)).click()
  await square(page, uci.slice(2, 4)).click()
}

async function settled(page: Page) {
  await expect(board(page).locator('.piece-moving, .piece-restored, .capture-ghost, .departing-arrows')).toHaveCount(0)
}

// Sample actual computed transforms at the origin, midpoint and destination.
async function sampleMotion(mover: Locator, duration: number, orientation: 'vertical' | 'horizontal') {
  const sample = await mover.evaluate((element, orientation) => {
    const animation = element.getAnimations().find(animation => animation.effect?.getTiming().duration)!
    animation.pause()
    const duration = Number(animation.effect!.getTiming().duration)
    const axis = orientation === 'vertical' ? 'y' : 'x'
    const values = [0, duration / 2, duration].map(time => {
      animation.currentTime = time
      const matrix = new DOMMatrix(getComputedStyle(element).transform)
      return axis === 'y' ? matrix.m42 : matrix.m41
    })
    animation.play()
    return { duration, values }
  }, orientation)
  expect(sample.duration).toBe(duration)
  expect(Math.abs(sample.values[0])).toBeGreaterThan(10)
  expect(Math.abs(sample.values[1])).toBeGreaterThan(0)
  expect(Math.abs(sample.values[1])).toBeLessThan(Math.abs(sample.values[0]))
  expect(sample.values[2]).toBeCloseTo(0)
  return sample.values[0]
}

test('Normal moves commit immediately, retain the board and coordinate guide and teaching transitions', async ({ page }) => {
  await configure(page, 'normal')
  await page.setViewportSize({ width: 1440, height: 960 })
  await openPawn(page)
  const original = await board(page).elementHandle()
  await guide(page, 'Next Move').click()
  await expect(page.getByRole('status')).toHaveText('Black to move')
  await expect(square(page, 'e4')).toHaveAccessibleName(/White pawn, last move/)
  const mover = square(page, 'e4').locator('.piece-moving')
  await expect(mover).toHaveAttribute('data-motion-from', 'e2')
  await expect(square(page, 'd5').locator('.highlight')).toHaveCSS('opacity', '0')
  await expect(square(page, 'e4').locator('.previous-square')).toHaveCSS('opacity', '0')
  await expect(board(page).locator('.arrows')).toHaveCSS('opacity', '0')
  expect(await sampleMotion(mover, 200, 'vertical')).toBeGreaterThan(0)
  await expect(board(page).locator('.arrows')).toHaveAccessibleName('green arrow from d7 to d5')
  await expect.poll(async () => board(page).locator('.arrows').evaluate(element => Number(getComputedStyle(element).opacity))).toBe(.8)
  await settled(page)
  expect(await original!.evaluate(element => element.isConnected && element === document.querySelector('main .chessboard'))).toBe(true)
  await guide(page, 'Previous Step').click()
  await expect(square(page, 'e2').locator('.piece-moving')).toHaveAttribute('data-motion-from', 'e4')
  expect(await sampleMotion(square(page, 'e2').locator('.piece-moving'), 200, 'vertical')).toBeLessThan(0)
  await settled(page)
  await expect(square(page, 'e2')).toHaveAccessibleName(/White pawn/)
})

test('capture fades, reverses and the same-position explanation replaces its arrows cleanly', async ({ page }) => {
  await configure(page)
  await openPawn(page)
  await guide(page, 'Next Move').click()
  await settled(page)
  await guide(page, 'Next Move').click()
  await settled(page)
  await guide(page, 'Next Explanation').click()
  await expect(board(page).locator('.arrows')).toHaveAccessibleName('red arrow from e4 to d5')
  await expect(board(page).locator('.departing-arrows')).toHaveAttribute('aria-hidden', 'true')
  await expect(board(page).locator('.piece-moving')).toHaveCount(0)
  await settled(page)
  await guide(page, 'Next Move').click()
  await expect(square(page, 'd5')).toHaveAccessibleName(/White pawn, last move/)
  const ghost = board(page).locator('.capture-ghost')
  await expect(ghost).toHaveAttribute('aria-hidden', 'true')
  const opacity = await ghost.evaluate(element => {
    const animation = element.getAnimations()[0]
    animation.pause()
    animation.currentTime = 0
    const from = Number(getComputedStyle(element).opacity)
    animation.currentTime = 175
    const middle = Number(getComputedStyle(element).opacity)
    animation.play()
    return { from, middle }
  })
  expect(opacity.from).toBe(1)
  expect(opacity.middle).toBeGreaterThan(0)
  expect(opacity.middle).toBeLessThan(1)
  await settled(page)
  await guide(page, 'Previous Step').click()
  await expect(square(page, 'e4').locator('.piece-moving')).toHaveAttribute('data-motion-from', 'd5')
  await expect(square(page, 'd5').locator('.piece-restored')).toBeVisible()
  await expect(square(page, 'd5')).toHaveAccessibleName(/Black pawn/)
  await settled(page)
})

for (const width of [320, 390]) {
  test('flipped mobile move and resize remain aligned at ' + width + ' px', async ({ page }) => {
    await configure(page)
    await page.setViewportSize({ width, height: 880 })
    await openPawn(page)
    await page.getByRole('button', { name: 'Flip board' }).click()
    await guide(page, 'Next Move').click()
    const mover = square(page, 'e4').locator('.piece-moving')
    await expect(mover).toHaveAttribute('data-motion-from', 'e2')
    expect(await sampleMotion(mover, 350, 'vertical')).toBeLessThan(0)
    await page.setViewportSize({ width: width + 40, height: 880 })
    await settled(page)
    const destination = await square(page, 'e4').boundingBox()
    const piece = await square(page, 'e4').locator('.playing-piece').boundingBox()
    expect(Math.abs(piece!.x + piece!.width / 2 - destination!.x - destination!.width / 2)).toBeLessThan(1)
    expect(Math.abs(piece!.y + piece!.height / 2 - destination!.y - destination!.height / 2)).toBeLessThan(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 40)
    await guide(page, 'Next Move').click()
    await page.getByRole('button', { name: 'Flip board' }).click()
    await settled(page)
    await expect(square(page, 'd5')).toHaveAccessibleName(/Black pawn/)
    await expect(board(page).locator('.square').first()).toHaveAttribute('data-square', 'a8')
  })
}

test('drag release does not replay the piece motion and rapid navigation and reset discard stale layers', async ({ page }) => {
  await configure(page)
  await openPawn(page)
  await square(page, 'e2').dragTo(square(page, 'e4'))
  await expect(square(page, 'e4')).toHaveAccessibleName(/White pawn/)
  await expect(board(page).locator('.piece-moving')).toHaveCount(0)
  await guide(page, 'Next Move').click()
  await guide(page, 'Next Explanation').click()
  await guide(page, 'Next Move').click()
  await expect(square(page, 'd5')).toHaveAccessibleName(/White pawn/)
  await page.getByRole('button', { name: 'Reset board' }).click()
  await expect(page.getByRole('status')).toHaveText('Movement diagram')
  await expect(board(page).locator('.piece-moving, .capture-ghost, .departing-arrows')).toHaveCount(0)
  await expect(board(page).locator('.square .playing-piece')).toHaveCount(1)
  await expect(board(page).locator('.arrows')).toHaveAccessibleName(/green arrow from e2 to e4/)
  await expect(page.getByRole('table').getByRole('button')).toHaveCount(0)
})

test('en passant removes the actual pawn, and reverse navigation restores it', async ({ page }) => {
  await configure(page)
  await openPawn(page)
  for (const uci of ['e2e4', 'a7a6', 'e4e5', 'd7d5']) await move(page, uci)
  await move(page, 'e5d6')
  await expect(square(page, 'd6').locator('.piece-moving')).toHaveAttribute('data-motion-from', 'e5')
  await expect(square(page, 'd5')).toHaveAccessibleName(/empty/)
  const ghost = board(page).locator('.capture-ghost')
  await expect(ghost).toHaveCSS('left', /px/)
  const ghostBox = (await ghost.boundingBox())!
  const removedBox = (await square(page, 'd5').boundingBox())!
  expect(ghostBox.x).toBeCloseTo(removedBox.x, 0)
  expect(ghostBox.y).toBeCloseTo(removedBox.y, 0)
  await page.getByRole('button', { name: 'Previous move' }).click()
  await expect(square(page, 'd5').locator('.piece-restored')).toBeVisible()
  await expect(square(page, 'e5').locator('.piece-moving')).toHaveAttribute('data-motion-from', 'd6')
  await settled(page)
})

test('castling animates both pieces together and reverses them', async ({ page }) => {
  await configure(page)
  await openPawn(page)
  for (const uci of ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'g8f6']) await move(page, uci)
  await move(page, 'e1g1')
  await expect(board(page).locator('.piece-moving')).toHaveCount(2)
  await expect(square(page, 'g1').locator('.piece-moving')).toHaveAttribute('data-motion-from', 'e1')
  await expect(square(page, 'f1').locator('.piece-moving')).toHaveAttribute('data-motion-from', 'h1')
  await page.getByRole('button', { name: 'Previous move' }).click()
  await expect(square(page, 'e1').locator('.piece-moving')).toHaveAttribute('data-motion-from', 'g1')
  await expect(square(page, 'h1').locator('.piece-moving')).toHaveAttribute('data-motion-from', 'f1')
  await settled(page)
})

test('promotion animation displays the traveling pawn and the chosen piece at arrival', async ({ page }) => {
  await configure(page)
  await openPawn(page)
  for (const uci of ['a2a4', 'h7h5', 'a4a5', 'h5h4', 'a5a6', 'h4h3', 'a6b7', 'h3g2', 'b7a8']) await move(page, uci)
  await page.getByRole('button', { name: 'Promote to knight' }).click()
  const mover = square(page, 'a8').locator('.piece-moving')
  await expect(mover.locator('.promotion-start .piece-id')).toHaveText('P')
  await expect(mover.locator('.promotion-finish .piece-id')).toHaveText('N')
  await expect(board(page).locator('.capture-ghost .piece-id')).toHaveText('R')
  await expect(square(page, 'a8')).toHaveAccessibleName(/White knight/)
  await settled(page)
  await expect(square(page, 'a8').locator('.piece-id')).toHaveText('N')
  await page.getByRole('button', { name: 'Previous move' }).click()
  await expect(square(page, 'b7').locator('.promotion-start .piece-id')).toHaveText('N')
  await expect(square(page, 'b7').locator('.promotion-finish .piece-id')).toHaveText('P')
  await settled(page)
})

test('system reduced motion cancels an active transition and keeps subsequent moves instant', async ({ page }) => {
  await configure(page)
  await openPawn(page)
  await guide(page, 'Next Move').click()
  await expect(board(page).locator('.piece-moving')).toHaveCount(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await settled(page)
  await expect(board(page)).toHaveCSS('--movement-duration', '0ms')
  await guide(page, 'Next Move').click()
  await expect(board(page).locator('.piece-moving, .departing-arrows')).toHaveCount(0)
  await expect(square(page, 'd5')).toHaveAccessibleName(/Black pawn/)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(board(page)).toHaveCSS('--movement-duration', '350ms')
})

test('motion preferences preview and persist speed and enablement without resetting Learn', async ({ page }, info) => {
  await page.goto('./#pawn')
  await guide(page, 'Next Explanation').click()
  await page.getByRole('button', { name: 'Settings' }).click()
  const dialog = page.getByRole('dialog', { name: 'Settings' })
  await dialog.getByRole('tab', { name: 'Animation' }).click()
  await page.screenshot({ path: info.outputPath('animation-settings-desktop.png') })
  await page.setViewportSize({ width: 390, height: 880 })
  expect(await dialog.locator('.appearance-controls').evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true)
  await page.screenshot({ path: info.outputPath('animation-settings-mobile.png') })
  await page.setViewportSize({ width: 1280, height: 900 })
  await expect(dialog.getByLabel('Normal', { exact: true })).toBeChecked()
  await dialog.getByLabel('Slow', { exact: true }).check()
  const preview = dialog.getByRole('group', { name: 'Appearance preview board' })
  await expect(preview).toHaveCSS('--movement-duration', '350ms')
  await dialog.getByRole('button', { name: 'Preview move' }).click()
  await expect(preview.locator('.piece-moving')).toHaveCount(1)
  await dialog.getByRole('button', { name: 'Save changes' }).click()
  await expect(board(page)).toHaveCSS('--movement-duration', '350ms')
  await expect(page.getByRole('status')).toHaveText('White to move')
  await page.reload()
  await expect(board(page)).toHaveCSS('--movement-duration', '350ms')
  await page.getByRole('button', { name: 'Settings' }).click()
  await dialog.getByRole('tab', { name: 'Animation' }).click()
  await dialog.getByLabel('Instant', { exact: true }).check()
  await expect(preview).toHaveCSS('--movement-duration', '0ms')
  await dialog.getByLabel('Fast', { exact: true }).check()
  await expect(preview).toHaveCSS('--movement-duration', '120ms')
  await dialog.getByLabel('Enable animations').uncheck()
  await expect(dialog.getByLabel('Fast', { exact: true })).toBeDisabled()
  await dialog.getByRole('button', { name: 'Save changes' }).click()
  await expect(board(page)).toHaveCSS('--movement-duration', '0ms')
  await page.reload()
  await expect(board(page)).toHaveCSS('--movement-duration', '0ms')
  await guide(page, 'Next Explanation').click()
  await guide(page, 'Next Move').click()
  await expect(board(page).locator('.piece-moving')).toHaveCount(0)
})

test('angular teaching paths fade between explanations and flipping cancels old geometry', async ({ page }) => {
  await configure(page)
  await page.goto('./#knight')
  await expect(board(page).locator('.arrows [data-shape="angular"]')).toHaveCount(4)
  await guide(page, 'Next Explanation').click()
  await expect(board(page).locator('.arrows [data-shape="angular"]')).toHaveCount(1)
  await expect(board(page).locator('.departing-arrows')).toHaveAttribute('aria-hidden', 'true')
  await expect(board(page).locator('.arrows')).toHaveCSS('opacity', '0')
  await page.getByRole('button', { name: 'Flip board' }).click()
  await expect(board(page).locator('.departing-arrows')).toHaveCount(0)
  await expect(board(page).locator('.arrows [data-shape="angular"]')).toHaveAttribute('data-bend', '250,350')
  await expect(board(page).locator('.arrows')).toHaveCSS('opacity', '0.8')
})
