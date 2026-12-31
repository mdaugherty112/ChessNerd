import { expect, test } from '@playwright/test'

test('desktop navigation, history and saved appearance', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Piece Movement')
  await expect(page.locator('main h3')).toHaveCount(6)
  await page.screenshot({ path: info.outputPath('desktop.png'), fullPage: true })
  await page.getByRole('button', { name: 'Toggle Piece Movement' }).press('Enter')
  await page.getByRole('navigation').getByText('Knight').click()
  await expect(page).toHaveURL(/\/ChessNerd\/#knight$/)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Knight')
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Piece Movement')
  await page.getByRole('button', { name: 'Toggle navigation' }).click()
  await expect(page.getByRole('navigation')).toBeHidden()
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByLabel('dark').check()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.reload()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  const notice = await page.request.get('./notices.txt')
  expect(await notice.text()).toContain('MIT License')
})

for (const width of [320, 390, 820]) {
  test.describe('touch at ' + width, () => {
    test.use({ viewport: { width, height: 850 }, hasTouch: true, colorScheme: 'dark' })
    test('drawer, deep links and blocked storage', async ({ page }, info) => {
      await page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', { get() { throw Error('Unavailable') } })
      })
      await page.goto('./')
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Piece Movement')
      await page.screenshot({ path: info.outputPath('touch-' + width + '.png'), fullPage: true })
      await page.getByRole('button', { name: 'Open navigation' }).tap()
      await page.getByRole('button', { name: 'Toggle Notation & Symbols' }).tap()
      await page.getByRole('link', { name: 'Understanding Engine Analysis' }).tap()
      await expect(page.getByRole('dialog')).toBeHidden()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Understanding Engine Analysis')
      expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width)
      await page.getByRole('button', { name: 'Settings' }).tap()
      await page.getByLabel('light').check()
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
    })
  })
}
