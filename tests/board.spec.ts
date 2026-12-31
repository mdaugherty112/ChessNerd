import { expect, test, type Page } from '@playwright/test'

function square(page: Page, name: string) {
  return page.locator('[data-square="' + name + '"]')
}

async function clickMove(page: Page, uci: string) {
  await square(page, uci.slice(0, 2)).click()
  await square(page, uci.slice(2)).click()
}

test('Pawn lesson, alternative moves and playback stay synchronized', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('./')
  await page.getByRole('main').getByRole('link', { name: /^Pawn/ }).click()
  await expect(page).toHaveURL(/\/ChessNerd\/#pawn$/)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pawn')
  const history = page.getByRole('table')
  await expect(page.locator('.square')).toHaveCount(64)
  await square(page, 'e2').click()
  await expect(square(page, 'e4')).toHaveAccessibleName(/legal destination/)
  await square(page, 'e5').click()
  await expect(history.getByRole('button')).toHaveCount(0)
  await square(page, 'e4').click()
  await expect(page.getByRole('status')).toHaveText('Black to move')
  await square(page, 'd7').dragTo(square(page, 'd5'))
  await square(page, 'e4').click()
  await expect(square(page, 'd5')).toHaveAccessibleName(/legal capture/)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: info.outputPath('pawn-desktop.png'), fullPage: true })
  await square(page, 'd5').click()
  await expect(page.getByText('Example complete')).toBeVisible()
  await expect(history.locator('[aria-current]')).toHaveText('exd5')
  await page.getByRole('button', { name: 'First move' }).click()
  await expect(square(page, 'e2')).toHaveAccessibleName(/White pawn/)
  await page.getByRole('button', { name: 'Next move' }).click()
  await expect(history.locator('[aria-current]')).toHaveText('e4')
  await page.getByRole('button', { name: 'Last move', exact: true }).click()
  await expect(square(page, 'd5')).toHaveAccessibleName(/White pawn/)
  await page.getByRole('button', { name: 'Previous move' }).click()
  await expect(square(page, 'd5')).toHaveAccessibleName(/Black pawn/)
  await history.getByText('e4').click()
  await clickMove(page, 'e7e5')
  await expect(page.getByText('Free play')).toBeVisible()
  await expect(history.getByRole('button')).toHaveCount(2)
  await page.getByRole('button', { name: 'Return to example' }).click()
  await page.getByRole('button', { name: 'Show move' }).click()
  await expect(history.locator('[aria-current]')).toHaveText('d5')
  await page.getByRole('button', { name: 'Reset board' }).click()
  await expect(history.getByRole('button')).toHaveCount(0)
  await expect(page.locator('.previous-square')).toHaveCount(0)
})

test('keyboard motion follows the flipped board', async ({ page }) => {
  await page.goto('./#pawn')
  await page.getByRole('button', { name: 'Flip board' }).click()
  await expect(page.locator('.square').first()).toHaveAttribute('data-square', 'h1')
  await square(page, 'e2').press('Enter')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Space')
  await expect(square(page, 'e4')).toHaveAccessibleName(/White pawn, last move/)
  await expect(square(page, 'e4')).toBeFocused()
})

test('promotion can be cancelled or completed as an underpromotion', async ({ page }) => {
  await page.goto('./#pawn')
  for (const uci of ['a2a4','h7h5','a4a5','h5h4','a5a6','h4h3','a6b7','h3g2','b7a8']) {
    await clickMove(page, uci)
  }
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(square(page, 'b7')).toHaveAccessibleName(/White pawn/)
  await square(page, 'a8').click()
  await page.getByRole('button', { name: 'Promote to knight' }).click()
  await expect(square(page, 'a8')).toBeFocused()
  await expect(square(page, 'a8')).toHaveAccessibleName(/White knight/)
  await expect(page.locator('td [aria-current]')).toHaveText('bxa8=N')
})

for (const width of [320, 390, 820]) {
  test.describe('board at ' + width, () => {
    test.use({ hasTouch: true, viewport: { width, height: 880 }, colorScheme: 'dark' })
    test('touch moves and flipped drag', async ({ page }, info) => {
      await page.goto('./#pawn')
      await square(page, 'e2').tap()
      await square(page, 'e4').tap()
      await page.getByRole('button', { name: 'Flip board' }).tap()
      const from = (await square(page, 'd7').boundingBox())!
      const to = (await square(page, 'd5').boundingBox())!
      const client = await page.context().newCDPSession(page)
      for (const [type, point] of [['touchStart', from], ['touchMove', to], ['touchEnd', null]] as const) {
        await client.send('Input.dispatchTouchEvent', {
          type, touchPoints: point ? [{ x: point.x + point.width / 2, y: point.y + point.height / 2 }] : [],
        })
      }
      await expect(square(page, 'd5')).toHaveAccessibleName(/Black pawn, last move/)
      await expect(page.locator('.previous-square')).toHaveCount(2)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.screenshot({ path: info.outputPath('pawn-' + width + '.png'), fullPage: true })
    })
  })
}

test('castling and en passant update both affected pieces', async ({ page }) => {
  await page.goto('./#pawn')
  for (const move of ['e2e4','a7a6','e4e5','d7d5']) await clickMove(page, move)
  await square(page, 'e5').click()
  await expect(square(page, 'd6')).toHaveAccessibleName(/legal capture/)
  await square(page, 'd6').click()
  await expect(square(page, 'd5')).toHaveAccessibleName(/empty/)
  await expect(square(page, 'd6')).toHaveAccessibleName(/White pawn/)
  await page.getByRole('button', { name: 'Reset board' }).click()
  for (const move of ['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6','e1g1']) await clickMove(page, move)
  await expect(square(page, 'g1')).toHaveAccessibleName(/White king/)
  await expect(square(page, 'f1')).toHaveAccessibleName(/White rook/)
  await expect(page.locator('td [aria-current]')).toHaveText('O-O')
})
